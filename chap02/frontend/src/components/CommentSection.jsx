import { useEffect, useState } from 'react';
import { getComments } from '../api/comments.js';
import Button from './Button.jsx';
import CommentForm from './CommentForm.jsx';
import CommentItem from './CommentItem.jsx';
import LoadingState from './LoadingState.jsx';
import styles from './CommentSection.module.css';

const STEP = 10;

// 댓글 목록 + 작성 폼. 서버는 댓글을 항상 오래된 순으로 준다.
// "더 보기"는 1페이지를 더 큰 size 로 다시 받는다. 작성·삭제 후에도 같은 방식으로 다시 받아서
// 페이지 경계가 밀려 생기는 중복·누락을 피한다.
export default function CommentSection({ postId, postAuthorId }) {
  const [limit, setLimit] = useState(STEP);
  const [reload, setReload] = useState(0);
  const requestKey = `${postId}|${limit}|${reload}`;
  const [result, setResult] = useState({ key: null });
  const loading = result.key !== requestKey;

  useEffect(() => {
    const controller = new AbortController();
    getComments(postId, { page: 1, size: limit, signal: controller.signal }).then(
      (data) => setResult({ key: requestKey, data }),
      (error) => {
        if (!error.canceled) setResult({ key: requestKey, error });
      },
    );
    return () => controller.abort();
  }, [requestKey, postId, limit]);

  const data = result.data;
  const items = data?.items ?? [];
  const total = data?.totalElements ?? 0;

  function handleCreated() {
    // 새 댓글은 맨 뒤에 붙는다. 바로 보이도록 전체 개수만큼 받는다.
    setLimit(Math.max(limit, total + 1));
    setReload((n) => n + 1);
  }

  function handleUpdated(updated) {
    setResult((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        items: prev.data.items.map((item) => (item.id === updated.id ? updated : item)),
      },
    }));
  }

  return (
    <section className={styles.section} aria-labelledby="comments-title">
      <h2 id="comments-title" className="heading2-bold">
        댓글 {data && <span className={styles.count}>({total.toLocaleString()}개)</span>}
      </h2>

      <CommentForm postId={postId} onCreated={handleCreated} />

      {loading && !data && <LoadingState message="댓글을 불러오는 중입니다…" />}

      {!loading && result.error && !data && (
        <div className={styles.error}>
          <p className="body2">{result.error.message}</p>
          <Button variant="secondary" onClick={() => setReload((n) => n + 1)}>
            다시 시도
          </Button>
        </div>
      )}

      {data && items.length === 0 && (
        <p className={`${styles.empty} body2`}>아직 댓글이 없습니다. 첫 댓글을 남겨 보세요.</p>
      )}

      {items.length > 0 && (
        <ul className={styles.list} aria-busy={loading}>
          {items.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              isPostAuthor={comment.author?.id === postAuthorId}
              onUpdated={handleUpdated}
              onDeleted={() => setReload((n) => n + 1)}
            />
          ))}
        </ul>
      )}

      {data && items.length < total && (
        <Button
          variant="secondary"
          className={styles.more}
          disabled={loading}
          onClick={() => setLimit((n) => n + STEP)}
        >
          {loading ? '불러오는 중…' : `댓글 더 보기 (${(total - items.length).toLocaleString()}개 남음)`}
        </Button>
      )}
    </section>
  );
}
