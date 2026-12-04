import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import useAuth from '../../auth/useAuth.js'
import styles from './AppShell.module.css'

const primaryNavigation = [
  { label: '게시글 목록', to: '/posts' },
  { label: '글작성', to: '/posts/new' },
  { label: '퀴즈 모음', to: '/quizzes' },
]

function UserIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.75 19c.65-3.25 2.75-5 6.25-5s5.6 1.75 6.25 5" />
    </svg>
  )
}

function getInitialTheme() {
  const savedTheme = window.localStorage.getItem('theme')

  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function AppShell() {
  const { user, signOut } = useAuth()
  const [theme, setTheme] = useState(getInitialTheme)
  const userInitial = user?.nickname?.trim()?.charAt(0) || user?.email?.trim()?.charAt(0) || ''
  const navClassName = ({ isActive }) =>
    `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`.trim()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem('theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark')
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.headerStart}>
            <Link className={styles.brand} to="/posts" aria-label="복습게시판 게시글 목록">
              <span className={styles.brandMark} aria-hidden="true">📝</span>
              <span className={`${styles.brandName} heading1`}>복습게시판</span>
            </Link>

            <nav className={styles.primaryNavigation} aria-label="주요 메뉴">
              {primaryNavigation.map((item) => (
                <NavLink key={item.to} className={navClassName} to={item.to} end={item.to === '/posts'}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className={styles.accountNavigation}>
            {user ? <>
              <Link className={styles.profileLink} to="/profile" aria-label="내 프로필">{userInitial || <UserIcon />}</Link>
              <span className={styles.userGreeting}>{user.nickname ?? user.email}님</span>
              <button className={styles.logoutLink} type="button" onClick={signOut}>로그아웃</button>
            </> : <>
              <Link className={styles.accountLink} to="/login">로그인</Link>
            </>}
            <button
              className={styles.themeButton}
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? '현재 다크 모드' : '현재 라이트 모드'}
              title={theme === 'dark' ? '현재 다크 모드' : '현재 라이트 모드'}
            >
              <span aria-hidden="true">{theme === 'dark' ? '🌙' : '☀️'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.copyrightGroup}>
            <Link className={styles.footerBrand} to="/posts">
              <span className={styles.footerBrandMark} aria-hidden="true">📝</span>
              <strong>복습게시판</strong>
            </Link>
            <span className={styles.divider} aria-hidden="true" />
            <small>기술 아티클을 읽고 복습 퀴즈를 풀며 지식을 쌓는 학습 커뮤니티입니다.</small>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default AppShell
