import styles from './CategoryBadge.module.css';

export default function CategoryBadge({ name }) {
  if (!name) return null;
  return <span className={`${styles.badge} label2-medium`}>{name}</span>;
}
