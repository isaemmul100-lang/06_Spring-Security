import { EditorContent, useEditor } from '@tiptap/react';
import { createExtensions } from './markdownExtensions.js';
import contentStyles from './MarkdownContent.module.css';

// 본문(마크다운)을 작성 화면과 같은 설정의 읽기 전용 에디터로 그린다.
// 정해 둔 노드에 없는 HTML 은 schema 에 없어서 버려진다 (innerHTML 로 그리지 않는다).
// React.lazy 로 불러서 상세 화면에서만 Tiptap 을 받는다 (default export 필요).
export default function MarkdownViewer({ content }) {
  const editor = useEditor(
    {
      extensions: createExtensions(),
      content: content ?? '',
      contentType: 'markdown',
      editable: false,
      injectCSS: false,
      editorProps: { attributes: { class: contentStyles.content } },
    },
    [content],
  );

  return <EditorContent editor={editor} />;
}
