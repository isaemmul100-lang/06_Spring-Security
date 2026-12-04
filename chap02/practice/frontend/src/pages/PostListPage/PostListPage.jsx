import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { getCategories } from '../../api/categories.js'
import { getPosts } from '../../api/posts.js'
import FeedbackState from '../../components/FeedbackState/FeedbackState.jsx'
import Pagination from '../../components/Pagination/Pagination.jsx'
import styles from './PostListPage.module.css'

const tablePageSizes = [10, 20, 50]
const cardPageSizes = [15, 30, 45]
const searchFetchSize = 50

const dateTimeFormatter = new Intl.DateTimeFormat('ko-KR', {
  day: '2-digit',
  hour: '2-digit',
  hour12: false,
  minute: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

function parsePositiveInteger(value, fallback) {
  const parsedValue = Number(value)
  return Number.isInteger(parsedValue) && parsedValue > 0
    ? parsedValue
    : fallback
}

function formatDateTime(value) {
  if (!value) return ''

  const parts = Object.fromEntries(
    dateTimeFormatter
      .formatToParts(new Date(value))
      .map(({ type, value: partValue }) => [type, partValue]),
  )

  return `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`
}

function getAuthorInitial(authorName) {
  return authorName?.trim().charAt(0).toUpperCase() || '?'
}

function matchesSearchQuery(post, query) {
  const normalizedQuery = query.trim().toLocaleLowerCase('ko-KR')
  if (!normalizedQuery) return true

  const searchableValues = [
    post.title,
    post.authorName,
    post.categoryName,
    post.createdAt,
    formatDateTime(post.createdAt),
  ]

  return searchableValues.some((value) =>
    String(value ?? '').toLocaleLowerCase('ko-KR').includes(normalizedQuery),
  )
}

async function getFilteredPosts({ categoryId, page, query, signal, size }) {
  const firstPage = await getPosts({
    categoryId,
    page: 1,
    signal,
    size: searchFetchSize,
  })
  const fetchPageCount = Math.ceil(firstPage.totalElements / searchFetchSize)
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, fetchPageCount - 1) }, (_, index) =>
      getPosts({
        categoryId,
        page: index + 2,
        signal,
        size: searchFetchSize,
      }),
    ),
  )
  const filteredPosts = [
    ...firstPage.items,
    ...remainingPages.flatMap((postsPage) => postsPage.items),
  ].filter((post) => matchesSearchQuery(post, query))
  const pageStart = (page - 1) * size

  return {
    ...firstPage,
    items: filteredPosts.slice(pageStart, pageStart + size),
    page: page - 1,
    size,
    totalElements: filteredPosts.length,
  }
}

function ViewIcon({ type }) {
  if (type === 'table') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M5 6.5h14M5 12h14M5 17.5h14" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <rect x="5" y="5" width="5" height="5" rx="1" />
      <rect x="14" y="5" width="5" height="5" rx="1" />
      <rect x="5" y="14" width="5" height="5" rx="1" />
      <rect x="14" y="14" width="5" height="5" rx="1" />
    </svg>
  )
}

function PostTable({ posts }) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">카테고리</th>
            <th scope="col">제목</th>
            <th scope="col">작성자</th>
            <th scope="col">등록일</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>
                <span className={`${styles.categoryBadge} caption1`}>
                  {post.categoryName}
                </span>
              </td>
              <td>
                <Link className={`${styles.titleLink} headline1`} to={`/posts/${post.id}`}>
                  {post.title}
                </Link>
              </td>
              <td>
                <span className={styles.author}>
                  <span className={`${styles.avatar} caption2`} aria-hidden="true">
                    {getAuthorInitial(post.authorName)}
                  </span>
                  <span className={styles.authorName}>{post.authorName}</span>
                </span>
              </td>
              <td className={`${styles.dateCell} caption1`}>
                <time dateTime={post.createdAt}>{formatDateTime(post.createdAt)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PostCards({ posts }) {
  return (
    <div className={styles.cardGrid}>
      {posts.map((post) => (
        <article key={post.id} className={styles.postCard}>
          <div className={styles.cardMeta}>
            <span className={`${styles.categoryBadge} caption1`}>
              {post.categoryName}
            </span>
          </div>
          <Link className={`${styles.cardTitle} heading2`} to={`/posts/${post.id}`}>
            {post.title}
          </Link>
          <div className={styles.cardFooter}>
            <span className={styles.author}>
              <span className={`${styles.avatar} caption2`} aria-hidden="true">
                {getAuthorInitial(post.authorName)}
              </span>
              <span>{post.authorName}</span>
            </span>
            <time className="caption1" dateTime={post.createdAt}>
              {formatDateTime(post.createdAt)}
            </time>
          </div>
        </article>
      ))}
    </div>
  )
}

function PostListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [view, setView] = useState('table')
  const [categories, setCategories] = useState([])
  const [categoryError, setCategoryError] = useState('')
  const [searchInput, setSearchInput] = useState(searchParams.get('q') ?? '')
  const [postsRequest, setPostsRequest] = useState({
    data: null,
    errorMessage: '',
    key: '',
    status: 'loading',
  })
  const [requestVersion, setRequestVersion] = useState(0)

  const page = parsePositiveInteger(searchParams.get('page'), 1)
  const pageSizes = view === 'card' ? cardPageSizes : tablePageSizes
  const requestedSize = parsePositiveInteger(searchParams.get('size'), pageSizes[0])
  const size = pageSizes.includes(requestedSize) ? requestedSize : pageSizes[0]
  const categoryId = searchParams.get('categoryId')
  const searchQuery = searchParams.get('q')?.trim() ?? ''

  const selectedCategoryId = useMemo(
    () => (categoryId == null ? '' : String(categoryId)),
    [categoryId],
  )
  const requestKey = `${page}:${size}:${selectedCategoryId}:${searchQuery}:${requestVersion}`
  const isCurrentRequest = postsRequest.key === requestKey
  const postsPage = postsRequest.data
  const status = isCurrentRequest || !postsRequest.data ? postsRequest.status : 'success'
  const errorMessage = isCurrentRequest ? postsRequest.errorMessage : ''
  const totalPages = Math.ceil((postsPage?.totalElements ?? 0) / size)
  const posts = postsPage?.items ?? []
  const firstVisibleItem = posts.length === 0 ? 0 : (page - 1) * size + 1
  const lastVisibleItem = Math.min(page * size, postsPage?.totalElements ?? 0)

  useEffect(() => {
    const normalizedParams = new URLSearchParams(searchParams)
    let shouldReplace = false

    if (searchParams.get('page') != null && String(page) !== searchParams.get('page')) {
      normalizedParams.set('page', String(page))
      shouldReplace = true
    }

    if (searchParams.get('size') != null && String(size) !== searchParams.get('size')) {
      normalizedParams.set('size', String(size))
      shouldReplace = true
    }

    if (
      categoryId != null &&
      String(parsePositiveInteger(categoryId, '')) !== categoryId
    ) {
      normalizedParams.delete('categoryId')
      shouldReplace = true
    }

    if (shouldReplace) {
      setSearchParams(normalizedParams, { replace: true })
    }
  }, [categoryId, page, searchParams, setSearchParams, size])

  useEffect(() => {
    const controller = new AbortController()

    getCategories({ signal: controller.signal })
      .then((data) => {
        setCategories(data ?? [])
        setCategoryError('')
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setCategoryError(error.message)
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    const postsPromise = searchQuery
      ? getFilteredPosts({
          categoryId: selectedCategoryId,
          page,
          query: searchQuery,
          signal: controller.signal,
          size,
        })
      : getPosts({
          categoryId: selectedCategoryId,
          page,
          signal: controller.signal,
          size,
        })

    postsPromise
      .then((data) => {
        setPostsRequest({
          data,
          errorMessage: '',
          key: requestKey,
          status: 'success',
        })
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setPostsRequest({
          data: null,
          errorMessage: error.message,
          key: requestKey,
          status: 'error',
        })
      })

    return () => controller.abort()
  }, [page, requestKey, searchQuery, selectedCategoryId, size])

  useEffect(() => {
    if (status !== 'success' || totalPages === 0 || page <= totalPages) return

    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('page', String(totalPages))
    setSearchParams(nextParams, { replace: true })
  }, [page, searchParams, setSearchParams, status, totalPages])

  function updateFilters(updates) {
    const nextParams = new URLSearchParams(searchParams)

    Object.entries(updates).forEach(([key, value]) => {
      if (value == null || value === '' || (key === 'page' && value === 1)) {
        nextParams.delete(key)
      } else {
        nextParams.set(key, String(value))
      }
    })

    setSearchParams(nextParams)
  }

  function handleCategoryChange(nextCategoryId) {
    updateFilters({ categoryId: nextCategoryId, page: 1 })
  }

  function handleSizeChange(event) {
    updateFilters({ page: 1, size: Number(event.target.value) })
  }

  function handleViewChange(nextView) {
    setView(nextView)
    updateFilters({ page: 1, size: nextView === 'card' ? 15 : 10 })
  }

  function handleSearchSubmit(event) {
    event.preventDefault()
    updateFilters({ page: 1, q: searchInput.trim() })
  }

  function handleSearchInput(event) {
    const value = event.target.value
    setSearchInput(value)
    if (!event.nativeEvent.isComposing) {
      updateFilters({ page: 1, q: value.trim() })
    }
  }

  function handleSearchCompositionEnd(event) {
    updateFilters({ page: 1, q: event.currentTarget.value.trim() })
  }

  function handleSearchClear() {
    setSearchInput('')
    updateFilters({ page: 1, q: '' })
  }

  return (
    <section className={styles.page}>
      <div className={styles.pageHeader}>
        <div className={styles.titleGroup}>
          <h1 className="title1">게시글 목록</h1>
        </div>
        <Link className={styles.createLink} to="/posts/new">
          새 글 작성
        </Link>
      </div>

      <div className={styles.filterBar}>
        <div className={styles.categoryFilters} aria-label="카테고리 필터">
          <button
            className={selectedCategoryId === '' ? styles.selectedFilter : ''}
            type="button"
            onClick={() => handleCategoryChange('')}
          >
            전체
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              className={
                selectedCategoryId === String(category.id)
                  ? styles.selectedFilter
                  : ''
              }
              type="button"
              onClick={() => handleCategoryChange(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className={styles.viewControl} aria-label="목록 보기 방식">
          <button
            className={view === 'table' ? styles.selectedView : ''}
            type="button"
            aria-label="테이블 보기"
            aria-pressed={view === 'table'}
            onClick={() => handleViewChange('table')}
          >
            <ViewIcon type="table" />
          </button>
          <button
            className={view === 'card' ? styles.selectedView : ''}
            type="button"
            aria-label="카드 보기"
            aria-pressed={view === 'card'}
            onClick={() => handleViewChange('card')}
          >
            <ViewIcon type="card" />
          </button>
        </div>
      </div>

      {categoryError && (
        <p className={`${styles.inlineError} label1`} role="status">
          카테고리를 불러오지 못해 전체 목록만 표시합니다.
        </p>
      )}

      {status === 'loading' && (
        <FeedbackState
          type="loading"
          title="게시글을 불러오는 중입니다"
          description="목록을 준비하고 있습니다."
        />
      )}

      {status === 'error' && (
        <FeedbackState
          type="error"
          title="게시글을 불러오지 못했습니다"
          description={errorMessage}
          action={
            <button
              className={styles.retryButton}
              type="button"
              onClick={() => setRequestVersion((version) => version + 1)}
            >
              다시 시도
            </button>
          }
        />
      )}

      {status === 'success' && (
        <>
          <div className={`${styles.resultSummary} caption1`}>
            <form className={styles.searchForm} role="search" onSubmit={handleSearchSubmit}>
              <label className="sr-only" htmlFor="post-search">
                게시글 검색
              </label>
              <input
                id="post-search"
                type="search"
                value={searchInput}
                placeholder="제목, 작성자, 날짜, 카테고리 검색"
                onChange={handleSearchInput}
                onCompositionEnd={handleSearchCompositionEnd}
              />
              <button type="submit">검색</button>
            </form>
          </div>

          {posts.length > 0 ? (
            <>
              <div className={view === 'table' ? styles.tableView : styles.cardView}>
                {view === 'table' ? (
                  <PostTable posts={posts} />
                ) : (
                  <PostCards posts={posts} />
                )}
              </div>
              <div className={styles.mobileCards}>
              <PostCards posts={posts} />
              </div>
            </>
          ) : (
            <FeedbackState
              type="empty"
              title={searchQuery ? '검색 결과가 없습니다' : '게시글이 없습니다'}
              description={
                searchQuery
                  ? '다른 검색어를 입력하거나 검색 조건을 확인해 주세요.'
                  : '선택한 조건에 등록된 게시글이 없습니다.'
              }
              action={
                searchQuery ? (
                  <button
                    className={styles.emptyCreateLink}
                    type="button"
                    onClick={handleSearchClear}
                  >
                    검색 초기화
                  </button>
                ) : (
                  <Link className={styles.emptyCreateLink} to="/posts/new">
                    새 글 작성
                  </Link>
                )
              }
            />
          )}

          <div className={styles.listFooter}>
            <span className={styles.resultSummary}>
              표시 중: <strong>{firstVisibleItem} - {lastVisibleItem}</strong> / 총{' '}
              <strong>{postsPage.totalElements}</strong>개
            </span>

            {totalPages > 0 ? (
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={(nextPage) => updateFilters({ page: nextPage })}
              />
            ) : (
              <span aria-hidden="true" />
            )}

            <label className={`${styles.pageSize} caption1`}>
              페이지당 항목:
              <select value={size} onChange={handleSizeChange}>
                {pageSizes.map((pageSize) => (
                  <option key={pageSize} value={pageSize}>
                    {pageSize}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </>
      )}
    </section>
  )
}

export default PostListPage
