import styles from './LoadingState.module.css';

export default function LoadingState({ message = '불러오는 중입니다…' }) {
  return (
    <div className={`${styles.loading} body2`} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      {message}
    </div>
  );
}
