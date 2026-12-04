import { useEffect, useState } from 'react';
import { applyTheme, getAppliedTheme, saveTheme, watchSystemTheme } from './theme.js';
import styles from './ThemeToggle.module.css';

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

// 헤더의 라이트/다크 전환 버튼.
// 첫 테마는 index.html 이 이미 적용해 두었으므로 그 값에서 시작한다.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(getAppliedTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => watchSystemTheme(setTheme), []);

  const isDark = theme === 'dark';
  const label = isDark ? '라이트 모드로 전환' : '다크 모드로 전환';

  function handleClick() {
    const next = isDark ? 'light' : 'dark';
    saveTheme(next);
    setTheme(next);
  }

  return (
    <button type="button" className={styles.toggle} onClick={handleClick} aria-label={label} title={label}>
      {/* 지금 테마가 아니라 누르면 바뀔 테마의 아이콘을 보여준다 */}
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
