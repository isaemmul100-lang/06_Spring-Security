import { Link, NavLink, useLocation } from 'react-router';
import Avatar from './Avatar.jsx';
import Button from './Button.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { useAuth } from './authContext.js';
import styles from './Header.module.css';

// 공통 헤더.
// 시안의 검색창·알림·"AI 요약 & 퀴즈"·"카테고리" 메뉴는 명세에 없어서 넣지 않는다 (docs/PLAN.md 0-3).
export default function Header() {
  const { member, logout } = useAuth();
  const location = useLocation();
  const onAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <Link to="/posts" className={styles.logo}>
            <span className="heading2-bold">복습노트</span>
            <span className={`${styles.logoSub} label2-medium`}>ReviewHub</span>
          </Link>
          <nav className={styles.nav} aria-label="주 메뉴">
            <NavLink
              to="/posts"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? `${styles.active} label1-bold` : 'label1-medium'}`
              }
            >
              학습 게시글
            </NavLink>
          </nav>
        </div>
        <div className={styles.right}>
          <Button to="/posts/new" className={styles.writeButton}>
            새 학습글 작성
          </Button>
          <ThemeToggle />
          {member ? (
            <>
              <div className={styles.member}>
                <Avatar name={member.nickname} />
                <div className={styles.memberText}>
                  <span className="label1-bold">{member.nickname} 님</span>
                  <span className={`${styles.email} caption1`}>{member.email}</span>
                </div>
              </div>
              <Button variant="ghost" onClick={logout}>
                로그아웃
              </Button>
            </>
          ) : (
            !onAuthPage && (
              <Button
                variant="ghost"
                to="/login"
                state={{ from: location.pathname + location.search }}
              >
                로그인
              </Button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
