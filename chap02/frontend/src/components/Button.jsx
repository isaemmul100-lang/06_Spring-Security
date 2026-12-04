import { Link } from 'react-router';
import styles from './Button.module.css';

// 공통 버튼. to 를 주면 링크(<Link>), 아니면 <button> 으로 그린다.
// variant: 'primary' | 'secondary' | 'ghost'
export default function Button({
  variant = 'primary',
  to,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const classes = `${styles.button} ${styles[variant]} label1-bold ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
