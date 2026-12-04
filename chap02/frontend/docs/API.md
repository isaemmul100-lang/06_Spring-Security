# 복습 게시판 REST API

> 출처: [`docs/openapi.json`](./openapi.json) (OpenAPI 3.1.0, `info.version` 1.0.0)
> 1~6장은 openapi.json 에 적힌 내용만 옮겼다. 명세만으로 알 수 없는 것은 **확인 필요**로 표시했다.
> [7장](#7-실제-서버-확인-결과)은 명세가 아니라 실제 서버에 요청해서 확인한 동작이다. 1~6장의 **확인 필요** 대부분의 답이 7장에 있다.

- 서버: `http://localhost:8080` (명세의 `servers` 값, 설명은 "Generated server url")
- 모든 경로는 `/api` 로 시작한다.

## 목차

1. [공통 사항](#1-공통-사항)
2. [인증](#2-인증)
3. [엔드포인트 한눈에 보기](#3-엔드포인트-한눈에-보기)
4. [목록 응답 페이징](#4-목록-응답-페이징)
5. [에러 응답](#5-에러-응답)
6. [도메인별 상세](#6-도메인별-상세)
   - [회원 / 인증](#61-회원--인증)
   - [카테고리](#62-카테고리)
   - [게시글](#63-게시글)
   - [게시글 요약](#64-게시글-요약)
   - [퀴즈](#65-퀴즈)
   - [댓글](#66-댓글)
7. [실제 서버 확인 결과](#7-실제-서버-확인-결과)

---

## 1. 공통 사항

### 응답 공통 형태

본문이 있는 응답은 모두 아래 형태로 감싸져 있다. 엔드포인트마다 `data` 의 타입만 다르다.

| 필드 | 타입 | 설명 |
|---|---|---|
| `status` | integer (int32) | 명세에 설명 없음 (확인 필요) |
| `message` | string | 명세에 설명 없음 (확인 필요) |
| `data` | 엔드포인트별 | 실제 응답 데이터 |

### 표기 규칙

- 아래 응답 필드 표의 필드 경로는 응답 본문 최상위 기준이다. 예: `data.author.id`
- 응답 Content-Type 은 명세에 `*/*` 로 되어 있다. 실제 값은 **확인 필요**.
- 요청 본문 Content-Type 은 모두 `application/json` 이다.
- 명세의 스키마에는 `required` 가 하나도 없다. 그래서 **요청·응답 필드의 필수 여부와 null 가능 여부는 모두 확인 필요**다.
- 경로 파라미터는 모두 필수(`required: true`)이고 타입은 integer (int64)다.

---

## 2. 인증

- openapi.json 에는 `securitySchemes` 도 `security` 도 없다. **어떤 엔드포인트도 인증이 필요하다고 표시돼 있지 않다.**
- 그래서 아래 표의 "인증" 칸은 모두 **확인 필요**로 적었다.
- 명세에서 확인되는 사실:
  - `POST /api/auth/login` 응답 `data` 는 회원 정보(`id`, `email`, `nickname`, `joinedAt`, `withdrawnAt`)뿐이다. 토큰 필드는 없다.
  - 응답 헤더(`Set-Cookie`, `Authorization` 등)는 명세에 정의돼 있지 않다.
  - 게시글 작성(`POST /api/posts`)과 댓글 작성(`POST /api/posts/{postId}/comments`)의 요청 본문에 `authorId` 필드가 있다.
- 로그인 상태를 어떻게 유지하는지(토큰, 세션 쿠키 등)는 **확인 필요**.

---

## 3. 엔드포인트 한눈에 보기

| 도메인 | 메서드 | 경로 | 하는 일 (operationId) | 인증 |
|---|---|---|---|---|
| 회원 / 인증 | `POST` | `/api/members` | `register` — 회원 가입 | 확인 필요 |
| 회원 / 인증 | `POST` | `/api/auth/login` | `login` — 로그인 | 확인 필요 |
| 카테고리 | `GET` | `/api/categories` | `findCategories` — 카테고리 목록 | 확인 필요 |
| 게시글 | `GET` | `/api/posts` | `findPosts` — 게시글 목록 (페이징) | 확인 필요 |
| 게시글 | `POST` | `/api/posts` | `createPost` — 게시글 작성 | 확인 필요 |
| 게시글 | `GET` | `/api/posts/{postId}` | `findPost` — 게시글 상세 | 확인 필요 |
| 게시글 | `PATCH` | `/api/posts/{postId}` | `updatePost` — 게시글 수정 | 확인 필요 |
| 게시글 | `DELETE` | `/api/posts/{postId}` | `deletePost` — 게시글 삭제 | 확인 필요 |
| 게시글 요약 | `POST` | `/api/posts/{postId}/summary` | `summary` — 게시글 요약 | 확인 필요 |
| 퀴즈 | `GET` | `/api/posts/{postId}/quizzes` | `findQuizzes` — 게시글의 퀴즈 목록 | 확인 필요 |
| 퀴즈 | `POST` | `/api/posts/{postId}/quizzes` | `generateQuizzes` — 퀴즈 생성 | 확인 필요 |
| 퀴즈 | `POST` | `/api/quizzes/{quizId}/grade` | `gradeQuiz` — 퀴즈 채점 | 확인 필요 |
| 댓글 | `GET` | `/api/posts/{postId}/comments` | `findComments` — 댓글 목록 (페이징) | 확인 필요 |
| 댓글 | `POST` | `/api/posts/{postId}/comments` | `createComment` — 댓글 작성 | 확인 필요 |
| 댓글 | `PATCH` | `/api/comments/{commentId}` | `updateComment` — 댓글 수정 | 확인 필요 |
| 댓글 | `DELETE` | `/api/comments/{commentId}` | `deleteComment` — 댓글 삭제 | 확인 필요 |

"하는 일" 칸은 경로와 operationId 를 보고 붙인 이름이다. 명세에는 엔드포인트 설명(`summary`, `description`)이 없다.

---

## 4. 목록 응답 페이징

페이징하는 엔드포인트는 두 개다.

- `GET /api/posts`
- `GET /api/posts/{postId}/comments`

`GET /api/categories`, `GET /api/posts/{postId}/quizzes` 는 페이징 없이 배열을 그대로 돌려준다.

### 요청: `pageable` 쿼리 파라미터

명세에는 `pageable` 이라는 **하나의 쿼리 파라미터**(필수)로 적혀 있고, 타입은 아래 객체(`Pageable`)다.

| 필드 | 타입 | 제약 |
|---|---|---|
| `page` | integer (int32) | 최솟값 0 |
| `size` | integer (int32) | 최솟값 1 |
| `sort` | string[] | 없음 |

- `page` 의 최솟값이 0 이다. 0 이 첫 페이지인지는 **확인 필요**.
- 쿼리 문자열에 실제로 어떻게 넣는지(`?page=0&size=10` 처럼 풀어 쓰는지 등)는 **확인 필요**.
- `sort` 값의 형식(예: 필드명, 정렬 방향 표기)은 **확인 필요**.
- 기본값(`page`, `size` 를 빼고 보냈을 때)은 명세에 없다. **확인 필요**.

### 응답: `data` 의 모양

| 필드 | 타입 | 설명 |
|---|---|---|
| `data.items` | 배열 | 현재 페이지 항목 |
| `data.page` | integer (int32) | 현재 페이지 번호. 0 부터인지 1 부터인지 **확인 필요** |
| `data.size` | integer (int32) | 페이지 크기 |
| `data.totalElements` | integer (int64) | 전체 항목 수 |

- **`totalPages` 필드는 응답에 없다.** `hasNext`, `last`, `first` 같은 필드도 없다.
- 응답의 페이징 정보는 위 네 필드가 전부다.

---

## 5. 에러 응답

- 명세에는 모든 엔드포인트에 **`200 OK` 응답만** 정의돼 있다. 4xx·5xx 응답과 에러 스키마는 없다.
- 에러가 났을 때의 HTTP 상태 코드와 본문 형태는 **확인 필요**.
  - 에러도 [응답 공통 형태](#응답-공통-형태)(`status`, `message`, `data`)를 쓰는지 **확인 필요**.
  - 생성 요청이 `200` 대신 `201` 등을 돌려주는지도 **확인 필요**.

---

## 6. 도메인별 상세

### 6.1 회원 / 인증

#### `POST /api/members` — 회원 가입

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | 없음 |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `RegisterMemberRequestDTO` (본문 필수) |
| 인증 | 확인 필요 |

요청 본문

| 필드 | 타입 |
|---|---|
| `email` | string |
| `nickname` | string |
| `password` | string |

응답 필드 (`200 OK`)

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.id` | integer (int64) |
| `data.email` | string |
| `data.nickname` | string |
| `data.joinedAt` | string (date-time) |
| `data.withdrawnAt` | string (date-time) |

#### `POST /api/auth/login` — 로그인

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | 없음 |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `LoginMemberRequestDTO` (본문 필수) |
| 인증 | 확인 필요 |

요청 본문

| 필드 | 타입 |
|---|---|
| `email` | string |
| `password` | string |

응답 필드 (`200 OK`)

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.id` | integer (int64) |
| `data.email` | string |
| `data.nickname` | string |
| `data.joinedAt` | string (date-time) |
| `data.withdrawnAt` | string (date-time) |

응답에 토큰 필드가 없다. 로그인 상태를 유지하는 방법은 [인증](#2-인증) 참고 (확인 필요).

---

### 6.2 카테고리

#### `GET /api/categories` — 카테고리 목록

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | 없음 |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 인증 | 확인 필요 |

응답 필드 (`200 OK`) — `data` 는 배열, 페이징 없음

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data[].id` | integer (int64) |
| `data[].name` | string |

---

### 6.3 게시글

#### `GET /api/posts` — 게시글 목록

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | 없음 |
| 쿼리 파라미터 | `pageable` (필수, [페이징](#4-목록-응답-페이징) 참고), `categoryId` (선택, integer int64) |
| 요청 본문 | 없음 |
| 인증 | 확인 필요 |

응답 필드 (`200 OK`) — 페이징 응답

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.items[].id` | integer (int64) |
| `data.items[].authorName` | string |
| `data.items[].categoryId` | integer (int64) |
| `data.items[].categoryName` | string |
| `data.items[].title` | string |
| `data.items[].createdAt` | string (date-time) |
| `data.page` | integer (int32) |
| `data.size` | integer (int32) |
| `data.totalElements` | integer (int64) |

목록 항목에는 `content`, `updatedAt`, `referenceUrl` 이 없다. 작성자도 객체가 아니라 `authorName` 문자열이다.

#### `POST /api/posts` — 게시글 작성

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | 없음 |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `CreatePostRequestDTO` (본문 필수) |
| 인증 | 확인 필요 |

요청 본문

| 필드 | 타입 |
|---|---|
| `title` | string |
| `content` | string |
| `categoryId` | integer (int64) |
| `authorId` | integer (int64) |
| `referenceUrl` | string |

응답 필드 (`200 OK`)

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.id` | integer (int64) |
| `data.title` | string |
| `data.content` | string |
| `data.author.id` | integer (int64) |
| `data.author.nickname` | string |
| `data.category.id` | integer (int64) |
| `data.category.name` | string |
| `data.referenceUrl` | string |
| `data.createdAt` | string (date-time) |
| `data.updatedAt` | string (date-time) |

#### `GET /api/posts/{postId}` — 게시글 상세

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 인증 | 확인 필요 |

응답 필드 (`200 OK`)

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.id` | integer (int64) |
| `data.title` | string |
| `data.content` | string |
| `data.author.id` | integer (int64) |
| `data.author.nickname` | string |
| `data.category.id` | integer (int64) |
| `data.category.name` | string |
| `data.referenceUrl` | string |
| `data.createdAt` | string (date-time) |
| `data.updatedAt` | string (date-time) |

#### `PATCH /api/posts/{postId}` — 게시글 수정

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `UpdatePostRequestDTO` (본문 필수) |
| 인증 | 확인 필요 |

요청 본문 — 작성과 달리 `authorId` 가 없다.

| 필드 | 타입 |
|---|---|
| `title` | string |
| `content` | string |
| `categoryId` | integer (int64) |
| `referenceUrl` | string |

바꾸지 않을 필드를 빼고 보내도 되는지(부분 수정인지)는 **확인 필요**.

응답 필드 (`200 OK`)

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.id` | integer (int64) |
| `data.title` | string |
| `data.content` | string |
| `data.author.id` | integer (int64) |
| `data.author.nickname` | string |
| `data.category.id` | integer (int64) |
| `data.category.name` | string |
| `data.referenceUrl` | string |
| `data.createdAt` | string (date-time) |
| `data.updatedAt` | string (date-time) |

#### `DELETE /api/posts/{postId}` — 게시글 삭제

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 인증 | 확인 필요 |

응답 (`200 OK`): 응답 본문 스키마가 정의돼 있지 않다. 본문이 오는지는 **확인 필요**.

---

### 6.4 게시글 요약

#### `POST /api/posts/{postId}/summary` — 게시글 요약

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 인증 | 확인 필요 |

응답 필드 (`200 OK`)

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.postId` | integer (int64) |
| `data.title` | string |
| `data.summary` | string |

---

### 6.5 퀴즈

#### `GET /api/posts/{postId}/quizzes` — 게시글의 퀴즈 목록

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 인증 | 확인 필요 |

응답 필드 (`200 OK`) — `data` 는 배열, 페이징 없음

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data[].id` | integer (int64) |
| `data[].postId` | integer (int64) |
| `data[].question` | string |
| `data[].answer` | string |
| `data[].createdAt` | string (date-time) |

#### `POST /api/posts/{postId}/quizzes` — 퀴즈 생성

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 객체가 아닌 **정수 하나** (integer int32). 본문 필수 아님 |
| 인증 | 확인 필요 |

- 이 정수가 무엇을 뜻하는지(예: 생성할 퀴즈 개수)는 명세에 설명이 없다. **확인 필요**.
- 본문을 빼고 보냈을 때 어떻게 되는지 **확인 필요**.

응답 필드 (`200 OK`) — `data` 는 배열

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data[].id` | integer (int64) |
| `data[].postId` | integer (int64) |
| `data[].question` | string |
| `data[].answer` | string |
| `data[].createdAt` | string (date-time) |

#### `POST /api/quizzes/{quizId}/grade` — 퀴즈 채점

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `quizId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 객체가 아닌 **문자열 하나** (string), Content-Type `application/json`. 본문 필수 |
| 인증 | 확인 필요 |

- 이 문자열이 무엇인지(예: 사용자가 입력한 답)는 명세에 설명이 없다. **확인 필요**.
- 문자열을 JSON 문자열(따옴표로 감싼 `"..."`)로 보내야 하는지, 그냥 텍스트로 보내도 되는지 **확인 필요**.

응답 필드 (`200 OK`)

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.quizId` | integer (int64) |
| `data.correct` | boolean |
| `data.feedback` | string |
| `data.answer` | string |
| `data.gradeBy` | string |

`data.gradeBy` 에 어떤 값이 오는지는 **확인 필요**.

---

### 6.6 댓글

#### `GET /api/posts/{postId}/comments` — 댓글 목록

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | `pageable` (필수, [페이징](#4-목록-응답-페이징) 참고) |
| 요청 본문 | 없음 |
| 인증 | 확인 필요 |

응답 필드 (`200 OK`) — 페이징 응답

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.items[].id` | integer (int64) |
| `data.items[].postId` | integer (int64) |
| `data.items[].body` | string |
| `data.items[].author.id` | integer (int64) |
| `data.items[].author.nickname` | string |
| `data.items[].createdAt` | string (date-time) |
| `data.items[].updatedAt` | string (date-time) |
| `data.page` | integer (int32) |
| `data.size` | integer (int32) |
| `data.totalElements` | integer (int64) |

#### `POST /api/posts/{postId}/comments` — 댓글 작성

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `CreateCommentRequestDTO` (본문 필수) |
| 인증 | 확인 필요 |

요청 본문

| 필드 | 타입 |
|---|---|
| `authorId` | integer (int64) |
| `body` | string |

응답 필드 (`200 OK`)

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.id` | integer (int64) |
| `data.postId` | integer (int64) |
| `data.body` | string |
| `data.author.id` | integer (int64) |
| `data.author.nickname` | string |
| `data.createdAt` | string (date-time) |
| `data.updatedAt` | string (date-time) |

#### `PATCH /api/comments/{commentId}` — 댓글 수정

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `commentId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 객체가 아닌 **문자열 하나** (string), Content-Type `application/json`. 본문 필수 |
| 인증 | 확인 필요 |

- 이 문자열이 수정할 댓글 내용(`body`)인지는 명세에 설명이 없다. **확인 필요**.
- JSON 문자열(따옴표로 감싼 `"..."`)로 보내야 하는지 **확인 필요**.

응답 필드 (`200 OK`)

| 필드 | 타입 |
|---|---|
| `status` | integer (int32) |
| `message` | string |
| `data.id` | integer (int64) |
| `data.postId` | integer (int64) |
| `data.body` | string |
| `data.author.id` | integer (int64) |
| `data.author.nickname` | string |
| `data.createdAt` | string (date-time) |
| `data.updatedAt` | string (date-time) |

#### `DELETE /api/comments/{commentId}` — 댓글 삭제

| 항목 | 내용 |
|---|---|
| 경로 파라미터 | `commentId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 인증 | 확인 필요 |

응답 (`200 OK`): 응답 본문 스키마가 정의돼 있지 않다. 본문이 오는지는 **확인 필요**.

---

## 7. 실제 서버 확인 결과

> 2026-12-01, 로컬 서버(`http://localhost:8080`)에 직접 요청해 확인했다. **명세(openapi.json)에 적힌 내용이 아니다.**
> 서버가 바뀌면 달라질 수 있다. 코드에서 쓰는 엔드포인트·필드 이름은 계속 1~6장(명세)을 기준으로 한다.

### 7.1 HTTP 상태 코드

명세에는 모두 `200` 만 적혀 있지만 실제로는 아래와 같다.

| 요청 | 성공 상태 | 본문 |
|---|---|---|
| 조회, 수정(`PATCH`), 로그인, 요약, 채점 | `200` | 공통 형태 |
| 생성: `POST /api/members`, `POST /api/posts`, `POST /api/posts/{postId}/comments`, `POST /api/posts/{postId}/quizzes` | `201` | 공통 형태 |
| 삭제: `DELETE /api/posts/{postId}`, `DELETE /api/comments/{commentId}` | `204` | **없음** |

### 7.2 에러 응답

에러도 공통 형태(`status`, `message`, `data`)를 쓴다. `data` 에는 `code`, `detail` 이 들어 있다.

```json
{ "status": 404, "message": "게시글을 찾을 수 없습니다.", "data": { "code": "POST_NOT_FOUND", "detail": null } }
```

| 상태 | `data.code` | 언제 | `message` / `detail` |
|---|---|---|---|
| 400 | `INVALID_INPUT` | 입력값 검사 실패 | `detail` 에 사용자에게 보여줄 만한 문장이 온다 (예: "제목은 1자 이상 200자 이하로 입력해주세요.") |
| 401 | `LOGIN_FAILED` | 이메일 없음, 비밀번호 틀림 (둘을 구분하지 않음) | "이메일 또는 비밀번호가 올바르지 않습니다." |
| 404 | `POST_NOT_FOUND`, `COMMENT_NOT_FOUND`, `QUIZ_NOT_FOUND`, `USER_NOT_FOUND`, `CATEGORY_NOT_FOUND` | 없는 id | `message` 에 문장 |
| 409 | `MEMBER_EMAIL_DUPLICATE` | 이미 가입한 이메일 | "이미 등록된 이메일입니다." |
| 500 | `INTERNAL_ERROR` | 숫자가 아닌 경로 id(`/api/posts/abc`), 본문 없이 보낸 `PATCH /api/comments/{id}` 등 | `detail` 에 Java 예외 문장이 그대로 온다. **화면에 보여주지 않는다** |

- `/api` 아래 없는 경로는 Spring 기본 형태로 온다: `{ "timestamp", "status", "error", "path" }`. 공통 형태가 아니다.
- 에러 `data.code`·`data.detail` 은 명세에 없는 필드다. 코드에서는 쓰지 않고 화면 문구는 `message` 만 쓴다 (AGENTS.md: 명세에 있는 필드만 쓴다).
- 이상한 점: 없는 퀴즈 id(`999999`)로 채점하면 404 가 아니라 `400 INVALID_INPUT` ("답을 제대로 입력해주세요.") 이 왔다. 지운 게시글의 퀴즈는 `404 QUIZ_NOT_FOUND` 였다.

### 7.3 페이징 (`GET /api/posts`, `GET /api/posts/{postId}/comments`)

- 쿼리는 풀어서 쓴다: `?page=0&size=6`. `pageable.page=…` 처럼 보내면 무시된다.
- `page` 는 **0 부터**다. 응답 `page` 도 0 부터다.
- 기본값: `page=0`, `size=20`. `size` 상한은 없다 (`size=1000` 도 그대로 받음).
- `page` 가 음수면 0 으로 처리한다. 마지막 페이지를 넘으면 `items` 가 빈 배열이다 (에러 아님).
- **`sort` 는 무시된다.** `createdAt,asc`, `title`, 없는 필드 이름을 보내도 결과가 같고 에러도 없다.
  - 게시글 목록: 항상 최신순 (`createdAt` 내림차순)
  - 댓글 목록: 항상 오래된 순 (`createdAt` 오름차순)
- `categoryId` 가 없는 카테고리면 빈 목록(`200`)이 온다.

### 7.4 인증

- 로그인 응답에 `Set-Cookie`, `Authorization` 헤더, 토큰 필드가 모두 없다.
- **인증을 요구하는 엔드포인트가 없다.** 아무 인증 정보 없이 글·댓글 작성, 수정, 삭제가 모두 된다.
- 서버는 작성자를 검사하지 않는다. 누구나 남의 글·댓글을 수정·삭제할 수 있다. 버튼을 작성자에게만 보이는 것은 화면에서만 하는 처리다.

### 7.5 입력값 검사

| 항목 | 서버 검사 | 실패 시 `detail` |
|---|---|---|
| 게시글 `title` | 1~200자 | "제목은 1자 이상 200자 이하로 입력해주세요." |
| 게시글 `content` | 1~12000자 | "본문은 1자 이상 12000자 이하로 입력해주세요." |
| 게시글 `referenceUrl` | **검사 없음** (`"not a url"` 도 저장됨) | — |
| 게시글 `authorId`, `categoryId` | 없는 id 면 404 | `USER_NOT_FOUND`, `CATEGORY_NOT_FOUND` |
| 댓글 `body` (작성·수정 모두) | 1~1000자, 공백만 있으면 실패 | "댓글은 1자 이상 1000자 이하로 입력해주세요." |
| 퀴즈 생성 개수 | 1~5 | "문제수는 1개이상 5개 이하여야합니다." |
| 채점 답 | 공백만 있으면 실패 | "답을 입력해주세요." |
| 회원 가입 `email`, `nickname`, `password` | **검사 없음**. 빈 문자열로도 가입된다 (`201`) | — |

회원 가입은 서버가 막지 않으므로 화면에서 반드시 검사한다.

### 7.6 문자열 하나를 받는 요청

`PATCH /api/comments/{commentId}`, `POST /api/quizzes/{quizId}/grade`

- 서버는 **받은 본문 글자를 그대로** 쓴다.
  - JSON 문자열로 보내면 (`"수정"`) 따옴표까지 저장된다.
  - 객체로 보내면 (`{"body":"수정"}`) 그 글자 전체가 저장된다.
- 그래서 **일반 텍스트로 보낸다.** `Content-Type: text/plain` 이 확실하다 (`application/json` 으로 일반 텍스트를 보내도 받기는 했다).
- axios 에서는 문자열을 그대로 `data` 로 넘기고 헤더를 `text/plain` 으로 지정한다. `JSON.stringify` 하지 않는다.
- 본문이 아예 비면 `500`, 공백만 있으면 `400` 이다.

### 7.7 게시글

- `PATCH /api/posts/{postId}` 는 **부분 수정**이다. `title` 만 보내도 나머지는 그대로다.
- 게시글을 등록해도 요약·퀴즈는 **자동으로 생기지 않는다** (등록 직후 퀴즈 목록이 빈 배열).
- 게시글을 지우면 그 글의 퀴즈도 사라진다 (퀴즈 목록 조회는 404, 퀴즈 채점은 `404 QUIZ_NOT_FOUND`).

### 7.8 요약 (`POST /api/posts/{postId}/summary`)

- **부를 때마다 새로 생성한다.** 같은 글에 두 번 불렀더니 문장이 달랐다. 요약을 저장하거나 조회하는 API 는 없다.
- 한 번에 **약 18초** 걸렸다.
- 응답은 한 번에 오는 JSON 이다 (흘려 보내는 방식 아님). axios 로 부른다.
- `summary` 는 줄바꿈으로 나뉜 3줄이다. 줄 끝에 공백 두 칸이 붙어 있다 (`"…  \n…  \n…"`).
- 줄 앞머리 형식은 매번 다르다. 한 번은 머리말이 없었고, 다른 한 번은 "핵심 주제:", "주요 내용:", "핵심 키워드:" 가 붙어 왔다.
- 화면에서는 `\n` 으로 나누고 앞뒤 공백을 지워서 보여준다.

### 7.9 퀴즈

- `POST /api/posts/{postId}/quizzes` 본문 정수 = **만들 문항 수** (1~5). 본문을 빼면 **3문항**을 만든다.
- 생성은 약 8~11초 걸렸다. 한 번에 오는 JSON 이다.
- **기존 퀴즈에 덧붙는다.** 2문항을 만든 뒤 다시 3문항을 만들면 목록은 5문항이 된다. 바꿔치기하지 않는다.
- 생성 응답(`201`)의 `data` 는 이번에 새로 만든 문항만 담는다.
- `POST /api/quizzes/{quizId}/grade`
  - 정답과 글자가 같으면 바로 채점한다: `gradeBy: "EXACT_MATCH"`, `feedback: "정답과 일치합니다"`, 약 0.15초.
  - 다르면 AI 모델이 채점한다: `gradeBy` 에 모델 이름(`"gpt-5-nano"`), 약 2.5~9초. 뜻이 같으면 정답으로 본다 (예: "200번대 코드" → 정답).
  - `answer` 는 **모범 답안**이다. 맞든 틀리든 항상 온다.
  - `feedback` 은 정답·오답 모두 설명 문장이다.
- `GET /api/posts/{postId}/quizzes` 응답에 모범 답안(`answer`)이 들어 있다.

### 7.10 날짜

- 형식: `2026-10-30T13:00:00`, `2026-12-01T14:47:49.4364145`. **시간대 표기가 없다.** 소수점 아래 자릿수도 일정하지 않다.
- 서버는 한국 시간으로 저장한다 (응답 `Date` 헤더가 05:47 GMT 일 때 `createdAt` 이 14:47).
- `new Date(문자열)` 은 시간대 없는 값을 브라우저의 현지 시간으로 읽는다. 한국 시간 환경에서는 그대로 맞는다 (Node 에서 위 형식 모두 파싱 확인).

### 7.11 확인할 때 남은 데이터

- 회원 2명이 남아 있다. 회원 삭제 API 가 없다.
  - id 6: 빈 이메일·닉네임으로 가입된 회원
  - id 7: 점검용 회원 `api점검`
- 점검용 게시글 37·38 과 그 댓글·퀴즈는 지웠다. 게시글 수는 확인 전과 같은 36개다.
