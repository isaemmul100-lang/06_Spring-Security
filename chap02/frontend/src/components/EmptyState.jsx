import styles from './EmptyState.module.css';

// 빈 목록, 찾을 수 없음, 오류 같은 상태 안내.
// action 에는 버튼 등을 넣는다.
export default function EmptyState({ title, description, action }) {
  return (
    <div className={styles.box}>
      <h2 className="heading2-bold">{title}</h2>
      {description && <p className={`${styles.description} body2`}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
