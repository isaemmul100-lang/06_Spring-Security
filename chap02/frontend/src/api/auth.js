import client from "./client.js";
import {
  getAccessToken,
  storeAccessToken,
  clearStoreAuth,
  decodeToken,
  MEMBER_KEY,
} from "./tokenStorage.js";

// 로그인 정보는 localStorage 에 둔다. 읽고 쓰는 코드는 이 파일에만 둔다.
// 지금 명세의 로그인 응답에는 토큰이 없어서 회원 정보만 저장한다.
// JWT 가 명세에 추가되면 같은 곳에 저장하고, client.js 에서 요청 헤더에 붙인다.
const STORAGE_KEY = "reviewhub.member";

export function login({ email, password }) {
  return client.post("/auth/login", { email, password });
}

export function register({ email, nickname, password }) {
  return client.post("/members", { email, nickname, password });
}

// 새로고침 했을 때 로그인 상태를 되돌리기 위해 사용
export function loadStoredMember() {
  const token = getAccessToken(); // 토큰 가져오기
  try {
    const raw = localStorage.getItem(MEMBER_KEY);
    if (!raw) return null;
    const member = JSON.parse(raw);
    if (
      member &&
      typeof member.id === "number" &&
      typeof member.nickname === "string"
    ) {
      return {
        id: member.id,
        email: member.email,
        nickname: member.nickname,
        role: decodeToken(token)?.role ?? member.role,
      };
    }
  } catch {
    // 저장된 값이 깨졌으면 로그인하지 않은 상태로 본다.
  }
  localStorage.removeItem(STORAGE_KEY);
  return null;
}

// 로그인 응답 전체를 받아서 토큰과 회원 정보를 함께 저장
// export function storeLogin(data) {
//   storeAccessToken(data.accessToken);
// }

// 로그인 응답을 받아 토큰과 회원정보 저장하는 함수
export function storeLogin(data) {
  // data : 로그인 응답
  const payload = decodeToken(data.accessToken) ?? {}; // 토큰 디코딩 (payload 꺼내기)
  const source = data.member ?? {}; // 로그인 응답에서 회원정보 가져오기
  const member = {
    // 회원정보 객체 -> localstorage에 회원이라고 담을 내용
    id: source.id ?? Number(payload.sub), // ?? : 병합연산자, 왼쪽이 null 일 때 오른쪽 사용
    email: source.email ?? payload.email,
    nickname: source.nickname ?? source.email ?? payload.email,
    role: payload.role,
  };
  storeAccessToken(data.accessToken);
  // 회원정보를 localstorage에 담았다.
  localStorage.setItem(MEMBER_KEY, JSON.stringify(member));
  return member;
}

// export function storeMember(member) {
//   const value = {
//     id: member.id,
//     email: member.email,
//     nickname: member.nickname,
//   };
//   localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
//   return value;
// }

export function clearStoredMember() {
  localStorage.removeItem(STORAGE_KEY);
}

// 권한 체크
export function isAdmin(member) {
  return member?.role === "ROLE_ADMIN";
}
