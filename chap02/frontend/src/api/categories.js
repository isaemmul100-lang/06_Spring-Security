import client from './client.js';

// 카테고리 목록은 여러 화면이 쓰고 잘 바뀌지 않아서 모듈에 캐시한다.
// - 캐시하는 요청이라 signal 을 붙이지 않는다 (한 화면이 취소하면 다른 화면도 실패하므로).
// - 실패는 캐시하지 않는다. 다음 호출에서 다시 요청한다.
let cached = null;

export function getCategories() {
  if (!cached) {
    cached = client.get('/categories').catch((error) => {
      cached = null;
      throw error;
    });
  }
  return cached;
}
