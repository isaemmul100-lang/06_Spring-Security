import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect, useRef } from 'react';
import EditorToolbar from './EditorToolbar.jsx';
import { createExtensions } from './markdownExtensions.js';
import contentStyles from './MarkdownContent.module.css';
import styles from './MarkdownEditor.module.css';

// 게시글 본문 에디터. 값은 마크다운 문자열로 주고받는다.
// 에디터가 값을 들고 있으므로 initialValue 는 처음 한 번만 쓴다.
// React.lazy 로 불러서 이 화면에서만 Tiptap 을 받는다 (default export 필요).
export default function MarkdownEditor({ initialValue = '', onChange, placeholder, label, invalid, describedBy }) {
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    extensions: createExtensions({ placeholder }),
    content: initialValue,
    contentType: 'markdown',
    injectCSS: false, // 기본 CSS 는 MarkdownContent.module.css 에 토큰 색으로 옮겼다
    editorProps: {
      attributes: {
        class: `${contentStyles.content} ${styles.area}`,
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
      },
    },
    onUpdate: ({ editor: current }) => onChangeRef.current?.(current.getMarkdown()),
  });

  // 오류 상태와 설명 연결은 바뀔 수 있어서 따로 맞춘다.
  // 에디터가 아직 화면에 붙지 않았으면(StrictMode 의 재마운트 등) view 를 읽을 수 없으므로
  // 건너뛰고, 붙을 때(mount 이벤트) 다시 적용한다.
  useEffect(() => {
    if (!editor) return undefined;
    const apply = () => {
      if (editor.isDestroyed) return;
      let dom;
      try {
        dom = editor.view.dom;
      } catch {
        return;
      }
      if (invalid) dom.setAttribute('aria-invalid', 'true');
      else dom.removeAttribute('aria-invalid');
      if (describedBy) dom.setAttribute('aria-describedby', describedBy);
      else dom.removeAttribute('aria-describedby');
    };
    apply();
    editor.on('mount', apply);
    return () => editor.off('mount', apply);
  }, [editor, invalid, describedBy]);

  return (
    <div className={`${styles.frame} ${invalid ? styles.invalid : ''}`}>
      {editor && <EditorToolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}
