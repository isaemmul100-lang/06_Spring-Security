// 라이트/다크 테마 전환.
// 색은 src/tokens.css 가 :root(라이트)와 [data-theme="dark"](다크)에 이미 정의해 두었다.
// 여기서는 <html> 의 data-theme 만 바꾼다. 컴포넌트에 테마별 분기 코드를 쓰지 않는다.
//
// index.html 의 인라인 스크립트가 같은 규칙으로 첫 화면 전에 테마를 적용한다.
// 저장 키나 규칙을 바꾸면 그쪽도 함께 고친다.
const STORAGE_KEY = 'reviewhub.theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

// 사용자가 직접 고른 테마. 고른 적이 없으면 null
export function getSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // 저장소를 쓸 수 없으면 이번 방문에만 적용된다.
  }
}

export function getSystemTheme() {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

// 지금 <html> 에 적용된 테마
export function getAppliedTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

// color-scheme 도 함께 맞춰서 스크롤바·select 목록 같은 브라우저 기본 UI 도 테마를 따르게 한다.
export function applyTheme(theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

// 사용자가 직접 고르지 않았을 때만 운영체제 설정 변경을 따른다.
export function watchSystemTheme(onChange) {
  const query = window.matchMedia(DARK_QUERY);
  const listener = (event) => {
    if (!getSavedTheme()) onChange(event.matches ? 'dark' : 'light');
  };
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}
