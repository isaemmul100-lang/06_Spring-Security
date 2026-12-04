import { initialOf } from './format.js';
import styles from './Avatar.module.css';

// 이름 첫 글자를 넣은 동그란 아바타. 프로필 이미지 필드는 명세에 없다.
export default function Avatar({ name, size = 'md' }) {
  return (
    <span className={`${styles.avatar} ${styles[size]} label2-bold`} aria-hidden="true">
      {initialOf(name)}
    </span>
  );
}
