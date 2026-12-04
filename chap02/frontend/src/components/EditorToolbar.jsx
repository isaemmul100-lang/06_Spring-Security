import { useEditorState } from '@tiptap/react';
import { isAllowedLink } from './markdownExtensions.js';
import styles from './EditorToolbar.module.css';

const BUTTONS = [
  { key: 'h2', label: '제목', title: '큰 제목 (##)', isActive: (e) => e.isActive('heading', { level: 2 }), run: (c) => c.toggleHeading({ level: 2 }) },
  { key: 'h3', label: '소제목', title: '작은 제목 (###)', isActive: (e) => e.isActive('heading', { level: 3 }), run: (c) => c.toggleHeading({ level: 3 }) },
  { key: 'bold', label: '굵게', title: '굵게 (Ctrl+B)', isActive: (e) => e.isActive('bold'), run: (c) => c.toggleBold() },
  { key: 'italic', label: '기울임', title: '기울임 (Ctrl+I)', isActive: (e) => e.isActive('italic'), run: (c) => c.toggleItalic() },
  { key: 'code', label: '코드', title: '인라인 코드 (Ctrl+E)', isActive: (e) => e.isActive('code'), run: (c) => c.toggleCode() },
  { key: 'codeBlock', label: '코드 블록', title: '코드 블록 (```)', isActive: (e) => e.isActive('codeBlock'), run: (c) => c.toggleCodeBlock() },
  { key: 'bulletList', label: '• 목록', title: '글머리표 목록 (- )', isActive: (e) => e.isActive('bulletList'), run: (c) => c.toggleBulletList() },
  { key: 'orderedList', label: '1. 목록', title: '번호 목록 (1. )', isActive: (e) => e.isActive('orderedList'), run: (c) => c.toggleOrderedList() },
  { key: 'blockquote', label: '인용', title: '인용 (> )', isActive: (e) => e.isActive('blockquote'), run: (c) => c.toggleBlockquote() },
];

export default function EditorToolbar({ editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const result = { link: current.isActive('link') };
      for (const button of BUTTONS) result[button.key] = button.isActive(current);
      return result;
    },
  });

  function handleLink() {
    const previous = editor.getAttributes('link').href ?? '';
    const input = window.prompt('링크 주소를 입력하세요 (http:// 또는 https://). 비우면 링크를 지웁니다.', previous);
    if (input === null) return;
    const url = input.trim();
    const chain = editor.chain().focus().extendMarkRange('link');
    if (!url) {
      chain.unsetLink().run();
      return;
    }
    if (!isAllowedLink(url)) {
      window.alert('http:// 또는 https:// 로 시작하는 주소만 넣을 수 있습니다.');
      return;
    }
    // 선택한 글자가 없으면 주소 자체를 링크 글자로 넣는다.
    if (editor.state.selection.empty && !editor.isActive('link')) {
      chain.insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] }).run();
    } else {
      chain.setLink({ href: url }).run();
    }
  }

  return (
    <div className={styles.toolbar} role="toolbar" aria-label="본문 서식">
      {BUTTONS.map((button) => (
        <button
          key={button.key}
          type="button"
          className={`${styles.button} ${active?.[button.key] ? styles.active : ''} label2-bold`}
          title={button.title}
          aria-pressed={Boolean(active?.[button.key])}
          // 버튼을 눌러도 에디터 선택 영역과 한글 조합이 풀리지 않게 한다.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => button.run(editor.chain().focus()).run()}
        >
          {button.label}
        </button>
      ))}
      <button
        type="button"
        className={`${styles.button} ${active?.link ? styles.active : ''} label2-bold`}
        title="링크 (http·https 만)"
        aria-pressed={Boolean(active?.link)}
        onMouseDown={(event) => event.preventDefault()}
        onClick={handleLink}
      >
        링크
      </button>
    </div>
  );
}
