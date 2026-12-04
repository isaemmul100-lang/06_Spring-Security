import styles from './Footer.module.css';

// 공통 푸터. 시안의 이용약관·개인정보처리방침·피드백 링크는 연결할 페이지가 없어 넣지 않는다.
export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className="caption1">복습노트 (ReviewHub) · 효율적인 장기 기억을 위한 체계적 학습 보드</p>
      </div>
    </footer>
  );
}
