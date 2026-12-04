import styles from './CategoryChips.module.css';

// 카테고리 필터. 선택 값은 부모가 URL 쿼리스트링으로 관리한다.
// 칩별 글 개수는 명세에 없어서 표시하지 않는다.
export default function CategoryChips({ categories, selectedId, onSelect }) {
  const chips = [{ id: null, name: '전체' }, ...categories];

  return (
    <div className={styles.chips} role="group" aria-label="카테고리 필터">
      {chips.map((category) => {
        const selected = category.id === selectedId;
        return (
          <button
            key={category.id ?? 'all'}
            type="button"
            className={`${styles.chip} ${selected ? `${styles.selected} label1-bold` : 'label1-medium'}`}
            aria-pressed={selected}
            onClick={() => onSelect(category.id)}
          >
            {category.name}
          </button>
        );
      })}
    </div>
  );
}
