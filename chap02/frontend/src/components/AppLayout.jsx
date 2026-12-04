import { Outlet } from 'react-router';
import Footer from './Footer.jsx';
import Header from './Header.jsx';
import styles from './AppLayout.module.css';

// 모든 화면이 쓰는 틀: 헤더 + 본문 + 푸터.
// children 을 주면 Outlet 대신 그것을 그린다 (라우트 오류 화면에서 사용).
export default function AppLayout({ children }) {
  return (
    <div className={styles.layout}>
      <Header />
      <main className={styles.main}>{children ?? <Outlet />}</main>
      <Footer />
    </div>
  );
}
