import styles from './Alert.module.css';

// 폼 위·아래에 보여주는 안내 상자. variant: 'error' | 'success' | 'info'
export default function Alert({ variant = 'error', children }) {
  if (!children) return null;
  return (
    <div
      className={`${styles.alert} ${styles[variant]} label1`}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
