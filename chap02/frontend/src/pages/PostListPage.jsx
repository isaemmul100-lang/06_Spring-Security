import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { getCategories } from '../api/categories.js';
import { getPosts } from '../api/posts.js';
import Button from '../components/Button.jsx';
import CategoryChips from '../components/CategoryChips.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import Pagination from '../components/Pagination.jsx';
import PostCard from '../components/PostCard.jsx';
import { parsePositiveInt } from '../components/format.js';
import styles from './PostListPage.module.css';

const PAGE_SIZE = 6;

// 복습 보드 (게시글 목록). 카테고리와 페이지는 URL 쿼리스트링(?categoryId=&page=)에 둔다.
export default function PostListPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = parsePositiveInt(searchParams.get('categoryId'));
  const page = parsePositiveInt(searchParams.get('page')) ?? 1;

  const [categories, setCategories] = useState([]);
  const [retry, setRetry] = useState(0);
  // 응답을 요청 키와 함께 저장한다. 키가 지금 키와 다르면 불러오는 중이다.
  const requestKey = `${categoryId ?? ''}|${page}|${retry}`;
  const [result, setResult] = useState({ key: null });
  const loading = result.key !== requestKey;

  useEffect(() => {
    let active = true;
    getCategories().then(
      (data) => active && setCategories(data),
      () => {}, // 칩을 못 불러와도 목록은 보여준다 ("전체"만 남는다)
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getPosts({ page, size: PAGE_SIZE, categoryId, signal: controller.signal }).then(
      (data) => setResult({ key: requestKey, data }),
      (error) => {
        if (!error.canceled) setResult({ key: requestKey, error });
      },
    );
    return () => controller.abort();
  }, [requestKey, page, categoryId]);

  function updateQuery(next) {
    const params = new URLSearchParams();
    const nextCategory = 'categoryId' in next ? next.categoryId : categoryId;
    const nextPage = 'page' in next ? next.page : page;
    if (nextCategory) params.set('categoryId', String(nextCategory));
    if (nextPage > 1) params.set('page', String(nextPage));
    setSearchParams(params);
    window.scrollTo({ top: 0 });
  }

  const data = result.data;
  const showData = data && !result.error;

  return (
    <section className={styles.page}>
      <div className={styles.header}>
        <div className={styles.heading}>
          <h1 className="title2-bold">복습 보드</h1>
          <p className={`${styles.subtitle} body2`}>기록하고 복습하는 개발 학습 아카이브</p>
        </div>
        <Button to="/posts/new">노트 추가</Button>
      </div>

      <CategoryChips
        categories={categories}
        selectedId={categoryId}
        onSelect={(id) => updateQuery({ categoryId: id, page: 1 })}
      />

      {loading && !showData && <LoadingState />}

      {!loading && result.error && (
        <EmptyState
          title="게시글을 불러오지 못했습니다"
          description={result.error.message}
          action={
            <Button variant="secondary" onClick={() => setRetry((n) => n + 1)}>
              다시 시도
            </Button>
          }
        />
      )}

      {showData && data.items.length === 0 && !loading && (
        <EmptyState
          title={page > 1 ? '이 페이지에는 게시글이 없습니다' : '아직 게시글이 없습니다'}
          description={
            page > 1 ? '첫 페이지로 돌아가 보세요.' : '새로운 개념을 학습하고 첫 복습 노트를 작성해 보세요.'
          }
          action={
            page > 1 ? (
              <Button variant="secondary" onClick={() => updateQuery({ page: 1 })}>
                첫 페이지로
              </Button>
            ) : (
              <Button to="/posts/new">새 노트 작성</Button>
            )
          }
        />
      )}

      {showData && data.items.length > 0 && (
        <>
          <ul className={styles.grid} aria-busy={loading}>
            {data.items.map((post) => (
              <li key={post.id} className={loading ? styles.stale : undefined}>
                <PostCard post={post} listSearch={location.search} />
              </li>
            ))}
          </ul>

          <div className={styles.footer}>
            <p className={`${styles.summary} label1`}>
              전체 {data.totalElements}개 중 {(data.page - 1) * data.size + 1}–
              {(data.page - 1) * data.size + data.items.length}
            </p>
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onChange={(next) => updateQuery({ page: next })}
            />
          </div>
        </>
      )}
    </section>
  );
}
