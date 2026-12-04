import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { getCategories } from '../api/categories.js';
import { createPost, getPost, updatePost } from '../api/posts.js';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import NotFoundPost from '../components/NotFoundPost.jsx';
import PostForm from '../components/PostForm.jsx';
import { useAuth } from '../components/authContext.js';
import { parsePositiveInt } from '../components/format.js';
import styles from './PostWritePage.module.css';

// /posts/new (작성) 와 /posts/:postId/edit (수정) 이 함께 쓴다. 로그인해야 들어올 수 있다 (RequireAuth).
export default function PostWritePage() {
  const params = useParams();
  const isEdit = params.postId !== undefined;
  const postId = isEdit ? parsePositiveInt(params.postId) : null;
  if (isEdit && postId === null) return <NotFoundPost />;
  return <PostWriter key={postId ?? 'new'} postId={postId} />;
}

function PostWriter({ postId }) {
  const isEdit = postId !== null;
  const { member } = useAuth();
  const navigate = useNavigate();
  const [retry, setRetry] = useState(0);
  const requestKey = `${postId ?? 'new'}|${retry}`;
  const [result, setResult] = useState({ key: null });
  const loading = result.key !== requestKey;

  // 카테고리 목록과 (수정이면) 원래 글을 함께 불러온다.
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getCategories(),
      isEdit ? getPost(postId, { signal: controller.signal }) : Promise.resolve(null),
    ]).then(
      ([categories, post]) => setResult({ key: requestKey, categories, post }),
      (error) => {
        if (!error.canceled) setResult({ key: requestKey, error });
      },
    );
    return () => controller.abort();
  }, [requestKey, isEdit, postId]);

  const backPath = isEdit ? `/posts/${postId}` : '/posts';

  if (loading) return <LoadingState />;
  if (result.error?.status === 404) return <NotFoundPost />;
  if (result.error) {
    return (
      <EmptyState
        title="화면을 준비하지 못했습니다"
        description={result.error.message}
        action={
          <Button variant="secondary" onClick={() => setRetry((n) => n + 1)}>
            다시 시도
          </Button>
        }
      />
    );
  }

  const { categories, post } = result;
  // 남의 글 수정 주소로 들어오면 상세로 돌려보낸다 (서버는 작성자를 검사하지 않는다).
  if (isEdit && post.author?.id !== member.id) return <Navigate to={backPath} replace />;

  const initialValues = {
    categoryId: post?.category?.id ? String(post.category.id) : '',
    title: post?.title ?? '',
    content: post?.content ?? '',
    referenceUrl: post?.referenceUrl ?? '',
  };

  async function handleSubmit(values) {
    if (isEdit) {
      await updatePost(postId, values);
      navigate(`/posts/${postId}`, { replace: true });
    } else {
      const created = await createPost({
        ...values,
        authorId: member.id,
        referenceUrl: values.referenceUrl || undefined,
      });
      navigate(`/posts/${created.id}`, { replace: true });
    }
  }

  return (
    <div className={styles.page}>
      <Link to={backPath} className={`${styles.back} label1-medium`}>
        ← {isEdit ? '게시글로 돌아가기' : '목록으로 돌아가기'}
      </Link>

      <div className={styles.layout}>
        <section className={styles.card}>
          <h1 className="title3-bold">{isEdit ? '학습글 수정' : '새 학습글 작성'}</h1>
          <PostForm
            initialValues={initialValues}
            categories={categories}
            submitLabel={isEdit ? '수정 완료' : '글 등록'}
            onSubmit={handleSubmit}
            onCancel={() => navigate(backPath)}
          />
        </section>

        <aside className={styles.guide}>
          <h2 className="headline1-bold">AI 복습 요약 &amp; 퀴즈</h2>
          <p className="body2">
            글을 등록한 뒤 게시글 화면에서 AI 3줄 요약을 만들고, 퀴즈 화면에서 복습 퀴즈를 만들 수
            있습니다.
          </p>
          <p className="body2">핵심 개념을 자신의 말로 풀어 쓸수록 좋은 요약과 퀴즈가 나옵니다.</p>
        </aside>
      </div>
    </div>
  );
}
