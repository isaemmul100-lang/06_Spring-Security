import styles from './Pagination.module.css';

const WINDOW = 5; // 한 번에 보여줄 페이지 번호 수

function pageNumbers(page, totalPages) {
  const half = Math.floor(WINDOW / 2);
  let start = Math.max(1, page - half);
  const end = Math.min(totalPages, start + WINDOW - 1);
  start = Math.max(1, end - WINDOW + 1);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

// page 는 1부터 센다.
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav className={styles.pagination} aria-label="페이지">
      <button
        type="button"
        className={`${styles.item} label1-medium`}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="이전 페이지"
      >
        ‹
      </button>
      {pageNumbers(page, totalPages).map((number) => (
        <button
          key={number}
          type="button"
          className={`${styles.item} ${number === page ? `${styles.current} label1-bold` : 'label1-medium'}`}
          aria-current={number === page ? 'page' : undefined}
          onClick={() => onChange(number)}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        className={`${styles.item} label1-medium`}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="다음 페이지"
      >
        ›
      </button>
    </nav>
  );
}
