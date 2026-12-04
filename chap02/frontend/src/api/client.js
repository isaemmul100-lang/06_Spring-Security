// 서버 요청에 쓰는 axios 인스턴스. 모든 api 파일이 이 인스턴스만 쓴다.
//
// - baseURL 은 '/api'. 개발 중에는 Vite 프록시가 http://localhost:8080 으로 넘긴다.
// - 성공 응답은 공통 형태 { status, message, data } 에서 data 만 꺼내 돌려준다.
//   삭제(204)처럼 본문이 없으면 undefined 를 돌려준다.
// - 실패는 모두 ApiError 로 바꿔서 던진다. 화면 문구는 error.message 를 쓴다.
//   에러 본문의 data.code·data.detail 은 명세(openapi.json)에 없는 필드라 쓰지 않는다.
import axios from "axios";
import {
  clearStoreAuth,
  storeAccessToken,
  getAccessToken,
} from "./tokenStorage";

// 새로운 토큰이 들어오는 header 이름
const NEW_ACCESS_TOKEN_HEADER = "new-access-token";
const client = axios.create({
  baseURL: "/api",
});

export class ApiError extends Error {
  constructor({ status, message, canceled = false }) {
    super(message);
    this.name = "ApiError";
    this.status = status; // HTTP 상태. 네트워크 오류·취소는 0
    this.canceled = canceled; // AbortController 로 취소한 요청이면 true
  }
}

const FALLBACK_MESSAGES = {
  400: "입력한 내용을 다시 확인해주세요.",
  401: "로그인이 필요합니다.",
  403: "권한이 없습니다.",
  404: "요청한 내용을 찾을 수 없습니다.",
  409: "이미 처리된 요청입니다.",
};

// 공통 응답 형태인지 확인한다. Spring 기본 404 처럼 다른 모양이 올 때가 있다.
function isCommonBody(body) {
  return (
    body !== null &&
    typeof body === "object" &&
    typeof body.status === "number" &&
    typeof body.message === "string"
  );
}

function toApiError(error) {
  if (axios.isCancel(error)) {
    return new ApiError({
      status: 0,
      message: "요청이 취소되었습니다.",
      canceled: true,
    });
  }

  const response = error.response;
  if (!response) {
    return new ApiError({
      status: 0,
      message: "서버에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.",
    });
  }

  const { status, data: body } = response;
  if (status >= 500) {
    return new ApiError({
      status,
      message:
        "서버에서 요청을 처리하지 못했습니다. 잠시 후 다시 시도해주세요.",
    });
  }
  if (isCommonBody(body) && body.message) {
    return new ApiError({ status, message: body.message });
  }
  return new ApiError({
    status,
    message: FALLBACK_MESSAGES[status] ?? "요청을 처리하지 못했습니다.",
  });
}

// 요청에 대한 인터셉터
// 요청을 보낼 때마다 getAccessToken해서 token을 가져오고 있으면 header에 담아 보낸다.
client.interceptors.request.use((config) => {
  const token = getAccessToken(); // 토큰 가져오기
  console.log(`interceptor에서 토큰 가져옴 : ${token}`);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    return config;
  }
});

// 토큰 갱신
function renewToken(response) {
  const newToken = response?.headers?.[NEW_ACCESS_TOKEN_HEADER];
  if (newToken && getAccessToken()) {
    console.log(`새로운 토큰이 발급되었습니다 : ${newToken}`);

    storeAccessToken(newToken);
  }
}

// 401 : 만료나 위조가 되었을 때 기존 토큰 삭제
function handleUnauthorized(error) {
  // 401이 아니면 동작 X
  if (error.response?.status !== 401) return;
  // login 요청에서 에러가 생긴거면 동작 X
  if (error.config?.url?.startWith("/auth/login")) return;

  // 토큰 지워주기
  clearStoreAuth();
}

// axios를 사용한 요청의 응답이 돌아오면 동작할 인터셉터
client.interceptors.response.use(
  // 응답에 대한 인터셉터
  (response) => {
    renewToken(response); // 토큰갱신 호출
    return isCommonBody(response.data) ? response.data.data : undefined; // 응답의 형식이 올바르게 왔는지 확인 / 안 왔으면 undefined
  },
  // 에러가 발생했을 때
  (error) => handleUnauthorized(error),
);

export default client;
