import client from './client.js';

// 댓글은 서버가 항상 오래된 순으로 준다. page 는 화면 기준 1부터 받아서 0부터로 바꾼다.
export async function getComments(postId, { page = 1, size = 10, signal } = {}) {
  const data = await client.get(`/posts/${postId}/comments`, {
    params: { page: Math.max(1, page) - 1, size },
    signal,
  });
  return {
    items: data.items,
    page: data.page + 1,
    size: data.size,
    totalElements: data.totalElements,
  };
}

// body: { authorId, body }
export function createComment(postId, body) {
  return client.post(`/posts/${postId}/comments`, body);
}

// 본문은 문자열 하나. 서버가 받은 글자를 그대로 저장하므로 일반 텍스트로 보낸다.
// JSON.stringify 하면 따옴표까지 저장된다 (docs/API.md 7.6).
export function updateComment(commentId, text) {
  return client.patch(`/comments/${commentId}`, text, {
    headers: { 'Content-Type': 'text/plain' },
  });
}

export function deleteComment(commentId) {
  return client.delete(`/comments/${commentId}`);
}
