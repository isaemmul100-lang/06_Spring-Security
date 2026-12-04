import { Extension } from '@tiptap/react';
import { Placeholder } from '@tiptap/extensions';
import { Markdown } from '@tiptap/markdown';
import StarterKit from '@tiptap/starter-kit';

// 작성 화면(에디터)과 상세 화면(읽기 전용)이 같은 설정을 쓴다.
// 여기 없는 노드·서식은 schema 에 없어서 화면에 그려지지 않는다 (붙여넣은 HTML, <script> 등).

const HTTP_URL = /^https?:\/\/[^\s]+$/i;

// 링크는 http·https 주소만 허용한다.
export function isAllowedLink(url) {
  return typeof url === 'string' && HTTP_URL.test(url.trim());
}

// 제목 단계마다 타입 스타일 클래스를 붙인다 (font-size 를 CSS 에 직접 쓰지 않기 위해).
// ## → heading2, ### → headline1
const HeadingTypeClass = Extension.create({
  name: 'headingTypeClass',
  addGlobalAttributes() {
    return [
      {
        types: ['heading'],
        attributes: {
          typeClass: {
            default: null,
            parseHTML: () => null,
            renderHTML: (attributes) => ({
              class: attributes.level === 2 ? 'heading2-bold' : 'headline1-bold',
            }),
          },
        },
      },
    ];
  },
});

export function createExtensions({ placeholder } = {}) {
  const extensions = [
    StarterKit.configure({
      underline: false, // 마크다운 문법이 없어서 저장할 때 사라진다
      heading: { levels: [2, 3] },
      paragraph: { HTMLAttributes: { class: 'body1Reading' } },
      codeBlock: { HTMLAttributes: { class: 'label1Reading' } },
      link: {
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        isAllowedUri: (url) => isAllowedLink(url),
        shouldAutoLink: (url) => isAllowedLink(url),
        HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer nofollow' },
      },
    }),
    HeadingTypeClass,
    // breaks: 줄바꿈 한 번을 줄바꿈으로 읽는다. 일반 텍스트로 저장된 기존 글의 줄바꿈을 살리기 위해서다.
    Markdown.configure({ markedOptions: { gfm: true, breaks: true } }),
  ];
  if (placeholder) extensions.push(Placeholder.configure({ placeholder }));
  return extensions;
}
