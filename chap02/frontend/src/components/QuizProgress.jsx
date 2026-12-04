import styles from './QuizProgress.module.css';

// 진행 막대. done / total
export default function QuizProgress({ done, total }) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-label="퀴즈 진행률"
    >
      <div className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  );
}
