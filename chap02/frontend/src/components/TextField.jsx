import { useId } from 'react';
import styles from './TextField.module.css';

// 라벨 + 입력칸(input 또는 textarea) + 안내·오류 문구.
// multiline 이면 textarea. maxLength 를 주면 글자 수를 함께 보여준다.
export default function TextField({
  label,
  error,
  hint,
  multiline = false,
  value,
  maxLength,
  showCount = false,
  className = '',
  ...inputProps
}) {
  const id = useId();
  const messageId = `${id}-message`;
  const Tag = multiline ? 'textarea' : 'input';
  const message = error || hint;

  return (
    <div className={`${styles.field} ${className}`.trim()}>
      {(label || showCount) && (
        <div className={styles.labelRow}>
          {label && (
            <label htmlFor={id} className="label1-bold">
              {label}
            </label>
          )}
          {showCount && maxLength && (
            <span className={`${styles.count} caption1`}>
              {(value ?? '').length.toLocaleString()} / {maxLength.toLocaleString()}
            </span>
          )}
        </div>
      )}
      <Tag
        id={id}
        className={`${styles.input} ${multiline ? styles.textarea : ''} ${error ? styles.invalid : ''} body2`}
        value={value}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        {...inputProps}
      />
      {message && (
        <p id={messageId} className={`${error ? styles.error : styles.hint} caption1`}>
          {message}
        </p>
      )}
    </div>
  );
}
