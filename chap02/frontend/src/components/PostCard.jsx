import { Link } from 'react-router';
import Avatar from './Avatar.jsx';
import CategoryBadge from './CategoryBadge.jsx';
import { formatDate } from './format.js';
import styles from './PostCard.module.css';

// 목록 카드. 본문 미리보기·댓글 수는 목록 응답에 없어서 넣지 않는다.
// listSearch: 상세에서 "목록으로" 눌렀을 때 돌아올 쿼리스트링
export default function PostCard({ post, listSearch }) {
  return (
    <Link to={`/posts/${post.id}`} state={{ listSearch }} className={styles.card}>
      <div className={styles.top}>
        <CategoryBadge name={post.categoryName} />
        <time className={`${styles.date} caption1`} dateTime={post.createdAt}>
          {formatDate(post.createdAt)}
        </time>
      </div>
      <h2 className={`${styles.title} headline1-bold`}>{post.title}</h2>
      <div className={styles.author}>
        <Avatar name={post.authorName} size="sm" />
        <span className="label1-medium">{post.authorName}</span>
      </div>
    </Link>
  );
}
