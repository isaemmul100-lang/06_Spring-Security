// localStorage에 저장한 AccessTorken, 회원정보를 읽고 쓰는 곳

const TOKEN_KEY = "reviewhub.accessToken"; // 로그인 요청의 accessToken
export const MEMBER_KEY = 'reviewhub.member' // 회원정보 (토큰에 있는)

// 토큰을 로컬스토리지에서 꺼내오기
export function getAccessToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// 토큰을 로컬스토리지에 저장
export function storeAccessToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

// 토큰을 로컬스토리지에서 삭제 (user정보도 삭제)
export function clearStoreAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(MEMBER_KEY)
}

// JWT의 Payload를 읽고
// 디코딩 시켜서 JSON 형태로 return한다.
export function decodeToken(token) {
  try {
    const payload = token.split('.')[1]; // payload
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}