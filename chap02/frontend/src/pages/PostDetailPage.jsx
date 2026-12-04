import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { deletePost, getPost } from '../api/posts.js';
import Alert from '../components/Alert.jsx';
import Avatar from '../components/Avatar.jsx';
import Button from '../components/Button.jsx';
import CategoryBadge from '../components/CategoryBadge.jsx';
import CommentSection from '../components/CommentSection.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import QuizEntryCard from '../components/QuizEntryCard.jsx';
import SummaryCard from '../components/SummaryCard.jsx';
import { useAuth } from '../components/authContext.js';
import { formatDate, isHttpUrl, parsePositiveInt } from '../components/format.js';
import NotFoundPost from '../components/NotFoundPost.jsx';
import styles from './PostDetailPage.module.css';

// Tiptap 은 본문을 그릴 때만 필요하므로 따로 불러온다.
const MarkdownViewer = lazy(() => import('../components/MarkdownViewer.jsx'));

export default function PostDetailPage() {
  const params = useParams();
  const postId = parsePositiveInt(params.postId);
  // 숫자가 아닌 id 는 서버에 보내지 않는다 (서버가 500 을 낸다)
  if (postId === null) return <NotFoundPost />;
  return <PostDetail key={postId} postId={postId} />;
}

function PostDetail({ postId }) {
  const { member } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const listPath = `/posts${location.state?.listSearch ?? ''}`;

  const [retry, setRetry] = useState(0);
  const requestKey = `${postId}|${retry}`;
  const [result, setResult] = useState({ key: null });
  const loading = result.key !== requestKey;
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getPost(postId, { signal: controller.signal }).then(
      (data) => setResult({ key: requestKey, data }),
      (error) => {
        if (!error.canceled) setResult({ key: requestKey, error });
      },
    );
    return () => controller.abort();
  }, [requestKey, postId]);

  if (loading && !result.data) return <LoadingState />;
  if (result.error?.status === 404) return <NotFoundPost />;
  if (result.error) {
    return (
      <EmptyState
        title="게시글을 불러오지 못했습니다"
        description={result.error.message}
        action={
          <Button variant="secondary" onClick={() => setRetry((n) => n + 1)}>
            다시 시도
          </Button>
        }
      />
    );
  }

  const post = result.data;
  // 수정·삭제 버튼은 작성자에게만 보인다. 서버는 작성자를 검사하지 않는다 (docs/API.md 7.4).
  const isAuthor = member?.id === post.author?.id;

  async function handleDelete() {
    if (!window.confirm('이 게시글을 삭제할까요? 삭제하면 되돌릴 수 없습니다.')) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deletePost(post.id);
      navigate(listPath, { replace: true });
    } catch (error) {
      setDeleteError(error.message);
      setDeleting(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <Link to={listPath} className={`${styles.back} label1-medium`}>
          ← 목록으로 돌아가기
        </Link>
        <div className={styles.toolbarActions}>
          {isAuthor && (
            <>
              <Button variant="secondary" to={`/posts/${post.id}/edit`}>
                글 수정
              </Button>
              <Button variant="secondary" onClick={handleDelete} disabled={deleting}>
                {deleting ? '삭제 중…' : '삭제'}
              </Button>
            </>
          )}
          <Button variant="secondary" to={`/posts/${post.id}/quiz`}>
            AI 퀴즈 풀기
          </Button>
        </div>
      </div>

      <Alert>{deleteError}</Alert>

      <div className={styles.layout}>
        <article className={styles.article}>
          <header className={styles.articleHeader}>
            <CategoryBadge name={post.category?.name} />
            <h1 className={`${styles.title} title2-bold`}>{post.title}</h1>
            <div className={styles.meta}>
              <span className={styles.author}>
                <Avatar name={post.author?.nickname} size="sm" />
                <span className="label1-bold">{post.author?.nickname}</span>
              </span>
              <span className={styles.dot} aria-hidden="true">
                ·
              </span>
              <time className="label1" dateTime={post.createdAt}>
                {formatDate(post.createdAt)}
              </time>
              {isHttpUrl(post.referenceUrl) && (
                <a
                  className={`${styles.reference} label1-medium`}
                  href={post.referenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  참고 링크 ↗
                </a>
              )}
            </div>
          </header>
          {/* 본문은 마크다운이다. 작성 화면과 같은 설정의 읽기 전용 에디터로 그린다 (docs/PLAN.md 0-2 #3) */}
          <div className={styles.body}>
            <Suspense fallback={<LoadingState message="본문을 불러오는 중입니다…" />}>
              <MarkdownViewer content={post.content} />
            </Suspense>
          </div>
        </article>

        <aside className={styles.aside}>
          <SummaryCard postId={post.id} />
          <QuizEntryCard postId={post.id} />
        </aside>

        <div className={styles.comments}>
          <CommentSection postId={post.id} postAuthorId={post.author?.id} />
        </div>
      </div>
    </div>
  );
}
