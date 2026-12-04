import client from './client.js';

// 목록의 page 는 화면·URL 에서 1부터, 서버에서 0부터 센다. 변환은 이 파일 안에서만 한다.
// 서버는 sort 를 무시하고 항상 최신순으로 준다 (docs/API.md 7.3). 그래서 sort 를 보내지 않는다.
export async function getPosts({ page = 1, size = 6, categoryId, signal } = {}) {
  const params = { page: Math.max(1, page) - 1, size };
  if (categoryId) params.categoryId = categoryId;

  const data = await client.get('/posts', { params, signal });
  return {
    items: data.items,
    page: data.page + 1,
    size: data.size,
    totalElements: data.totalElements,
    // 응답에 totalPages 가 없어서 계산한다.
    totalPages: data.size > 0 ? Math.ceil(data.totalElements / data.size) : 0,
  };
}

export function getPost(postId, { signal } = {}) {
  return client.get(`/posts/${postId}`, { signal });
}

// body: { title, content, categoryId, authorId, referenceUrl }
export function createPost(body) {
  return client.post('/posts', body);
}

// body: { title, content, categoryId, referenceUrl } — 보낸 필드만 바뀐다 (부분 수정)
export function updatePost(postId, body) {
  return client.patch(`/posts/${postId}`, body);
}

export function deletePost(postId) {
  return client.delete(`/posts/${postId}`);
}

// 부를 때마다 서버가 새로 생성한다. 약 18초 걸린다 (docs/API.md 7.8).
export function summarizePost(postId, { signal } = {}) {
  return client.post(`/posts/${postId}/summary`, undefined, { signal });
}
