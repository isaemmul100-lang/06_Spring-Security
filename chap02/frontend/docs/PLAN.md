# 화면 개발 계획

> 기준 자료: [AGENTS.md](../AGENTS.md), [API.md](./API.md), [SCREENS.md](./SCREENS.md), `design/montage.tokens.json` (→ `src/tokens.css`), `design/stitch/`
>
> 라우트·파일 이름은 SCREENS.md 의 제안을 따른다. 바꾸면 이 문서와 SCREENS.md 를 같이 고친다.

## 순서 한눈에 보기

| 단계 | 내용 | 로그인 필요 | 끝나면 되는 것 |
|---|---|---|---|
| 0 | 시작 전에 정할 것, 실제 서버 응답 확인 | — | 완료 (2026-12-01) |
| 1 | 기반: 템플릿 정리, 글꼴, api/client.js, 라우터, 헤더·푸터 | — | 완료 (2026-12-01) |
| 2 | 복습 보드 (게시글 목록) | 아니오 | 완료 (2026-12-01) |
| 3 | 게시글 상세: 본문 | 아니오 | 완료 (2026-12-01) |
| 4 | 로그인 · 회원 가입 | — | 완료 (2026-12-01) |
| 5 | 글 작성 · 수정 · 삭제 | 예 | 완료 (2026-12-01) |
| 6 | 상세: 댓글 | 쓰기만 예 | 완료 (2026-12-01) |
| 7 | 상세: AI 요약 · 퀴즈 카드 | 아니오 (서버가 검사하지 않음) | 완료 (2026-12-01) |
| 8 | AI 퀴즈 세션 | 아니오 (서버가 검사하지 않음) | 완료 (2026-12-01) |
| 9 | 마무리: 빈·오류·로딩 상태, 다크 테마 점검 | — | 완료 (2026-12-01) |

**이 순서로 하는 이유**
- 읽기 화면(2·3)을 먼저 만든다. 로그인 없이 api/client.js, 페이징 변환, URL 쿼리 상태를 실제 서버로 검증할 수 있다.
- 쓰기 기능은 `authorId` 를 보내야 하므로(API.md 2장) 로그인(4)을 그 앞에 둔다.
- 작성 화면을 만들면 수정 화면은 같은 폼으로 끝난다. 그래서 5단계에 묶는다.
- AI 기능(7·8)은 응답이 느리고(요약 약 18초, 퀴즈 생성 약 10초) 로딩·실패 처리가 가장 많아서 뒤에 둔다.

---

## 0단계. 시작 전에 정할 것

### 0-1. 실제 서버 확인 결과 (2026-12-01 확인 완료)

자세한 것은 [API.md 7장](./API.md#7-실제-서버-확인-결과).

| # | 확인한 것 | 결과 | 계획에 반영 |
|---|---|---|---|
| 1 | `pageable` 넣는 법, `sort` | `?page=0&size=6` 로 풀어 쓴다. **`sort` 는 무시된다.** 게시글은 항상 최신순, 댓글은 항상 오래된 순. 기본 `size` 는 20 | 2단계: 정렬 선택 상자를 뺀다. `sort` 를 보내지 않는다 |
| 2 | `page` 시작 | 0 부터 (요청·응답 모두). 마지막을 넘으면 빈 `items` | 2·6단계: 변환은 `src/api/` 에서 |
| 3 | 에러 모양 | 공통 형태. `data.code`, `data.detail`. 400 은 `detail` 에 보여줄 문장. 500 의 `detail` 은 Java 예외라 보여주지 않는다. 생성은 `201`, 삭제는 `204` (본문 없음) | 1단계: `client.js` 에서 에러를 하나의 모양으로 정리 |
| 4 | 문자열 본문 | 받은 글자를 그대로 저장한다. JSON 문자열로 보내면 따옴표까지 저장된다 | 6·8단계: `text/plain` 으로 원문을 보낸다 |
| 5 | 인증 | 인증을 요구하는 엔드포인트 없음. 서버는 작성자를 검사하지 않는다 | 4단계: 로그인은 회원 정보 저장만. 5·6단계: 버튼 숨김은 화면 처리 |
| 6 | 등록 후 자동 생성 | 요약·퀴즈 모두 **자동으로 생기지 않는다** | 5단계: 등록 후 상세로 이동만. 생성은 7·8단계 |
| 7 | 요약 재호출 | **부를 때마다 새로 생성**, 약 18초 | 7단계: 상세를 열 때 자동으로 부르지 않고 "요약 보기" 버튼으로 |
| 8 | 퀴즈 필드 | 본문 정수 = 문항 수 1~5 (빼면 3). 생성하면 **기존 퀴즈에 덧붙는다**. 채점 `answer` = 모범 답안, `gradeBy` = `"EXACT_MATCH"` 또는 모델 이름 | 8단계 |
| 9 | 흘려 보내는지 | 요약·퀴즈 생성·채점 모두 한 번에 오는 JSON | 7·8단계: axios 로 부른다 |

**확인 중 새로 알게 된 것**
- 회원 가입은 서버가 입력값을 검사하지 않는다. 빈 이메일로도 가입된다. → 4단계에서 화면이 반드시 검사한다.
- `referenceUrl` 도 서버가 검사하지 않는다. → 5단계에서 URL 형식을 화면이 검사한다.
- 서버 길이 제한: 제목 1~200자, 본문 1~12000자, 댓글 1~1000자. → 입력칸 `maxLength` 와 화면 검사에 같은 값을 쓴다.
- 숫자가 아닌 경로 id(`/posts/abc`)를 보내면 서버가 500 을 낸다. → 요청 전에 숫자인지 확인하고, 아니면 "찾을 수 없음" 화면을 보여준다.

### 0-2. 결정 사항

| # | 항목 | 결정 |
|---|---|---|
| 1 | 간격 변수 이름 | `src/tokens.css` 가 기준이다. `--spacing-*` (예: `--spacing-16`) 를 쓴다. AGENTS.md 도 같은 이름으로 고쳤다 |
| 2 | 로그인 정보 | 나중에 JWT 를 `localStorage` 에 저장한다. 지금 명세의 로그인 응답에는 토큰이 없으므로, 우선 로그인 응답의 회원 정보를 `localStorage` 에 둔다. 저장·읽기는 한 곳(`src/api/auth.js`)에서만 한다 (4단계) |
| 3 | 본문(`content`)·댓글(`body`) 형식 | 본문: **마크다운** (2026-12-01 변경, Tiptap 에디터). 댓글: 일반 텍스트. 줄바꿈만 살려서 보여준다 (`white-space: pre-wrap`) |
| 4 | 글·댓글 수정·삭제 버튼 | 작성자에게만 보인다. `author.id` 와 로그인 회원 `id` 가 같을 때만 그린다 |
| 5 | 명세에 없는 기능 | 모두 뺀다 (0-3) |

### 0-3. 구현하지 않는 것 (명세 없음)

결정 0-2 #5 에 따라 만들지 않는다. 시안에 자리가 있으면 그 요소를 뺀다. 자세한 것은 [SCREENS.md 9장](./SCREENS.md#9-명세에-없는-데이터-모음).

- 헤더: 검색창, 알림, "AI 요약 & 퀴즈" 메뉴 (게시글 없이 보여줄 데이터가 없음)
- 목록: 카드 본문 미리보기, 카드 댓글 수, 카테고리별 글 개수, "댓글 많은순" 정렬
- 작성: 임시저장 (서버·브라우저 모두), 태그, 새 카테고리 추가
- 상세: 읽는 시간, 태그, 대댓글(답글), 요약 키워드 강조
- 퀴즈: 문항 유형, 힌트, 점수·부분 정답, 채점 기록 불러오기, 복습 완료 기록, 답안 글자 수 제한(300자)

API 응답 값으로 바로 만드는 표시는 남긴다. 예: 전체 페이지 수(`totalElements`, `size`), 이니셜 아바타(닉네임), 상대 시간(`createdAt`), 작성자 배지(`author.id` 비교). 작성 화면의 글자 수·단어 수도 입력값으로 세는 것이라 남긴다.

---

## 1단계. 기반

| 할 일 | 파일 | 비고 |
|---|---|---|
| Vite 템플릿 지우기 | `src/App.css`, `src/assets/*`, `public/icons.svg` 삭제. `src/index.css` 는 다시 쓴다 | 지금 `index.css` 에 `#fff`, `#aa3bff` 등 직접 적힌 색이 있다 |
| 문서 기본값 | `index.html` | `lang="ko"`, `<title>복습노트</title>` |
| 글꼴 | `index.html` | 토큰 `$meta.fontLoading` 의 Pretendard 스타일시트를 링크한다. Stitch 의 Manrope·Public Sans·Material Symbols 는 쓰지 않는다 |
| 전역 스타일 | `src/index.css` | 페이지 배경, 기본 글자색, box-sizing 정도만 둔다. 모든 값은 `var(--…)` |
| axios 인스턴스 | `src/api/client.js` | `baseURL: '/api'`. 응답의 `data` 만 꺼내 돌려준다. 에러는 `ApiError` (`status`, `message`, `canceled`) 하나의 모양으로 정리한다. 화면 문구는 공통 형태의 `message` 를 쓴다. 에러의 `data.code`·`data.detail` 은 명세에 없는 필드라 쓰지 않는다 (AGENTS.md). 공통 형태가 아닌 응답(Spring 기본 404 등)과 네트워크 오류는 상태별 고정 문구로 바꾼다. `204` 는 본문이 없으므로 `undefined` 를 돌려준다 |
| 라우터 | `src/main.jsx`, `src/App.jsx` | react-router. `/` → `/posts` 로 이동, 없는 주소는 `NotFoundPage` |
| 공통 레이아웃 | `src/components/AppLayout.jsx`, `Header.jsx`, `Footer.jsx` (+ `.module.css`) | 헤더: 로고, "학습 게시글" 메뉴, "새 학습글 작성", 로그인 영역. 0-3 에서 뺀 것은 넣지 않는다 |

공통 버튼·칩·카드 같은 조각은 미리 다 만들지 않는다. 처음 필요한 단계에서 `src/components/` 에 만든다.

**시안 역할 → 토큰** (값이 다르면 토큰이 이긴다. DESIGN.md 본문의 값은 아래 토큰과 같다)

| 역할 | 토큰 |
|---|---|
| 페이지 배경 | `--semantic-background-neutral-secondary` |
| 카드·입력칸 배경 | `--semantic-background-neutral-primary` |
| 카드·입력칸 테두리 | `--semantic-line-neutral-primaryOpaque` |
| 기본 글자 / 보조 글자 / 입력 안내 글자 | `--semantic-foreground-neutral-primary` / `-secondary` / `-tertiary` |
| 주 버튼 / 마우스 올림 | `--semantic-surface-brand-heavy` / `--semantic-surface-brand-strong` |
| 포커스 링 | `--semantic-line-brand-focus` |
| 선택된 칩 | 배경 `--semantic-surface-brand-subtle`, 테두리 `--semantic-line-brand-primary` |
| 정답·오답 배지 | `--semantic-surface-positive-primary` + `--semantic-foreground-positive-primary`, `negative` 도 같은 방식 |
| 모달 뒤 배경 | `--semantic-effect-dimmer-primary` |
| 떠 있는 요소 그림자 | `--semantic-elevation-shadow-normal-*` (DESIGN.md 의 그림자 값은 토큰에 없음) |
| 카드 모서리 / 칩·배지 모서리 | `--radius-12` / `--radius-full` |
| 글자 | 타입 클래스 (`.title1-bold`, `.body2`, `.label1` 등). `font-size` 를 직접 쓰지 않는다 |

**완료 기준**: `npm run lint`·`npm run build` 통과. 브라우저에서 `/posts` 에 헤더·푸터만 있는 빈 화면이 뜬다.

---

## 2단계. 복습 보드 (게시글 목록) — `/posts`

| 할 일 | 파일 |
|---|---|
| 카테고리 요청 | `src/api/categories.js` — `getCategories()`. 여러 화면이 쓰므로 모듈에 캐시한다. **캐시하는 요청에는 signal 을 붙이지 않고, 실패는 캐시하지 않는다** |
| 게시글 목록 요청 | `src/api/posts.js` — `getPosts({ page, size, categoryId, signal })`. **화면의 page(1부터) ↔ 서버 page(0부터) 변환은 이 파일 안에서만 한다** |
| 화면 | `src/pages/PostListPage.jsx` |
| 조각 | `src/components/CategoryChips.jsx`, `PostCard.jsx`, `Pagination.jsx`, `EmptyState.jsx` |

- `categoryId`, `page` 는 URL 쿼리스트링에 둔다 (예: `/posts?categoryId=3&page=2`). useState 에 두지 않는다.
- 응답 모양은 `items`, `page`, `size`, `totalElements` 뿐이다. 전체 페이지 수는 `Math.ceil(totalElements / size)` 로 계산한다.
- 쿼리가 바뀌면 이전 요청을 `AbortController` 로 취소한다 (목록 요청은 캐시하지 않으므로 signal 을 붙인다).
- 서버가 `sort` 를 무시하고 항상 최신순으로 준다 (0-1 #1). 정렬 선택 상자는 넣지 않고 `sort` 도 보내지 않는다.
- `size` 는 시안대로 6 으로 보낸다 (서버 기본값은 20).
- URL 의 `page` 가 숫자가 아니거나 1 보다 작으면 1 로 본다. 마지막 페이지를 넘으면 빈 목록이 온다.

**완료 기준**: 칩을 누르면 URL 이 바뀌고 목록이 다시 온다. 페이지 버튼, 브라우저 뒤로가기, 새로고침을 해도 같은 화면이 나온다. 글이 없는 카테고리에서 빈 상태가 보인다.

---

## 3단계. 게시글 상세: 본문 — `/posts/:postId`

| 할 일 | 파일 |
|---|---|
| 요청 | `src/api/posts.js` — `getPost(postId, { signal })` |
| 화면 | `src/pages/PostDetailPage.jsx` |
| 조각 | `src/components/PostHeader.jsx` (카테고리 배지, 제목, 작성자, 작성일, 참고 링크), `PostBody.jsx` |

- 본문은 마크다운이다. 작성 화면과 같은 설정의 읽기 전용 Tiptap 에디터로 그린다 (아래 "추가 기능: 본문 에디터").
- 시안의 읽는 시간, 태그는 넣지 않는다 (0-3).
- "글 수정"·"삭제" 버튼 자리만 잡아 둔다. 동작은 5단계에서 붙인다.
- 오른쪽 사이드는 7단계, 댓글은 6단계에서 채운다.
- 없는 `postId` 를 열었을 때의 화면도 만든다. 서버는 `404 POST_NOT_FOUND` 를 준다.
- `postId` 가 숫자가 아니면 요청하지 않고 같은 "찾을 수 없음" 화면을 보여준다 (서버에 보내면 500).

**완료 기준**: 목록 카드 → 상세 → "목록으로 돌아가기" 했을 때 이전 필터·페이지가 그대로다.

---

## 4단계. 로그인 · 회원 가입 — `/login`, `/signup`

Stitch 시안이 없다. DESIGN.md 의 입력칸·버튼 규칙과 토큰으로 단순하게 만든다.

| 할 일 | 파일 |
|---|---|
| 요청 | `src/api/auth.js` — `login({ email, password })`, `register({ email, nickname, password })` |
| 화면 | `src/pages/LoginPage.jsx`, `src/pages/SignupPage.jsx` |
| 로그인 정보 공유 | `src/components/AuthProvider.jsx` — React Context (라이브러리 아님). 처음 뜰 때 `localStorage` 에서 읽어 온다 |

- **저장 (0-2 #2)**
  - 로그인 응답의 회원 정보(`id`, `email`, `nickname`)를 `localStorage` 에 저장한다.
  - `localStorage` 를 읽고 쓰는 코드는 `src/api/auth.js` 에만 둔다. 화면은 `AuthProvider` 를 통해서만 쓴다.
- **JWT 가 들어올 때**
  - 명세에 토큰이 추가되면 같은 저장소에 토큰을 넣는다.
  - `src/api/client.js` 의 요청 인터셉터에서 `Authorization` 헤더를 붙인다.
  - 지금은 명세에 토큰이 없으므로 이 부분은 만들지 않는다. 헤더 이름과 형식도 명세가 나온 뒤에 정한다.
- 헤더에 닉네임·이메일, 로그인·로그아웃 버튼을 붙인다.
- 로그아웃 API 는 명세에 없다. `localStorage` 에 저장한 정보만 지운다.
- **회원 가입은 서버가 입력값을 검사하지 않는다** (빈 이메일로도 가입됨). 이메일 형식, 닉네임·비밀번호 빈 값을 화면에서 반드시 검사한다. 이미 쓰는 이메일은 서버가 `409` 로 알려준다.
- 로그인 실패는 `401` 하나로 온다 (이메일 없음과 비밀번호 틀림을 구분하지 않음). 서버 `message` 를 그대로 보여준다.
- 쓰기 화면(5단계 이후)에 로그인하지 않은 채로 들어오면 `/login` 으로 보낸다. 로그인 후에는 원래 주소로 돌아간다.

**완료 기준**: 가입 → 로그인 → 헤더 표시 → 새로고침해도 로그인 유지 → 로그아웃하면 `localStorage` 에서 지워짐.

---

## 5단계. 글 작성 · 수정 · 삭제 — `/posts/new`, `/posts/:postId/edit`

| 할 일 | 파일 |
|---|---|
| 요청 | `src/api/posts.js` — `createPost(body)`, `updatePost(postId, body)`, `deletePost(postId)` |
| 화면 | `src/pages/PostWritePage.jsx` (작성·수정 함께. 주소로 구분) |
| 조각 | `src/components/PostForm.jsx` (카테고리 선택, 제목, 참고 링크, 본문, 글자 수·단어 수) |

- 작성: 본문에 `authorId` = 로그인 회원 `id`. 수정 요청에는 `authorId` 가 없다.
- 등록이 끝나면 `/posts/{data.id}` 로 이동한다.
- 등록해도 요약·퀴즈는 자동으로 생기지 않는다 (0-1 #6). 등록 후에는 상세로 이동만 하고, 생성은 상세(7단계)와 퀴즈 화면(8단계)에서 한다. 오른쪽 안내 카드의 "등록하면 AI 가 즉시 생성합니다" 문구는 사실과 달라 쓰지 않는다.
- 화면 검사는 서버 제한과 같게 한다: 제목 1~200자, 본문 1~12000자. `referenceUrl` 은 서버가 검사하지 않으므로 화면에서 URL 형식을 검사한다 (빈 값은 허용).
- 시안의 임시저장 버튼, 자동 임시저장 표시, 백업 안내 문구, 태그 칩, "+ 새 카테고리 추가"는 넣지 않는다 (0-3).
- 삭제: 상세 화면의 "삭제" → 확인창 → `deletePost` → `/posts`.
- "글 수정"·"삭제" 버튼은 게시글 `author.id` 와 로그인 회원 `id` 가 같을 때만 그린다 (0-2 #4). 수정 주소에 남이 직접 들어오면 상세로 돌려보낸다.

**완료 기준**: 작성 → 상세 확인 → 수정 → 상세에 반영 → 삭제 → 목록에서 사라짐. 제목·본문이 비면 등록 버튼이 막힌다. 다른 회원의 글에는 수정·삭제 버튼이 없다.

---

## 6단계. 상세: 댓글

| 할 일 | 파일 |
|---|---|
| 요청 | `src/api/comments.js` — `getComments(postId, { page, size, signal })`, `createComment(postId, { authorId, body })`, `updateComment(commentId, body)`, `deleteComment(commentId)` |
| 조각 | `src/components/CommentSection.jsx`, `CommentForm.jsx`, `CommentItem.jsx` |

- 댓글 수 제목은 `totalElements` 를 쓴다.
- 댓글은 서버가 항상 오래된 순으로 준다. "더 보기"는 다음 페이지를 목록 뒤에 붙인다.
- `updateComment` 는 `text/plain` 으로 원문을 보낸다 (`JSON.stringify` 하면 따옴표까지 저장된다).
- 댓글 길이는 1~1000자 (서버 제한과 같게).
- 댓글 목록도 페이징한다. 시안에 페이지 UI 가 없으므로 "더 보기" 버튼을 쓴다. 이 페이지는 URL 에 두지 않는다 (주소가 아니라 화면 조각의 상태다).
- "작성자" 배지: `comment.author.id === post.author.id`. 상대 시간("15분 전")은 `createdAt` 으로 계산한다.
- 댓글 내용은 일반 텍스트로 그린다 (0-2 #3). 입력칸의 "마크다운 링크와 코드 인라인 표기를 지원합니다" 문구는 쓰지 않는다.
- "수정"·"삭제"는 `comment.author.id` 와 로그인 회원 `id` 가 같을 때만 그린다 (0-2 #4).
- "답글" 버튼과 들여쓴 답글은 만들지 않는다 (0-3).
- 로그인하지 않았으면 작성 폼 대신 로그인 안내를 보여준다.

**완료 기준**: 작성·수정·삭제 후 목록과 개수가 맞는다. 다른 사람 댓글에는 수정·삭제가 보이지 않는다.

---

## 7단계. 상세: AI 요약 · 퀴즈 카드

| 할 일 | 파일 |
|---|---|
| 요청 | `src/api/posts.js` — `summarizePost(postId)` / `src/api/quizzes.js` — `getQuizzes(postId, { signal })` |
| 조각 | `src/components/SummaryCard.jsx`, `QuizEntryCard.jsx` |

- 요약은 부를 때마다 새로 생성되고 약 18초 걸린다 (0-1 #7). 상세를 열 때 자동으로 부르지 않는다. "AI 요약 보기" 버튼을 누르면 부르고, 받은 요약은 그 화면의 state 에 둔다 (다시 열면 다시 생성해야 한다).
- `summary` 는 `
` 으로 나누고 줄마다 앞뒤 공백을 지운다. 빈 줄은 버린다. 3줄이 아니어도 나온 줄 수대로 보여준다.
- 퀴즈 카드: `getQuizzes` 배열 길이로 "N문제 준비됨". 0 개면 "퀴즈 만들기" 상태로 보여준다 (생성 요청은 8단계에서 만든다).
- 요약·퀴즈 응답은 한 번에 오는 JSON 이다 (0-1 #9). axios 로 부른다. 기다리는 시간이 길어 axios 기본 timeout 을 짧게 두지 않는다.
- 생성 중에는 로딩 상태를 보여주고, 실패하면 다시 시도 버튼을 둔다.

**완료 기준**: 요약 3줄과 퀴즈 개수가 보인다. 요약 생성 중·실패 상태도 보인다.

---

## 8단계. AI 퀴즈 세션 — `/posts/:postId/quiz`

| 할 일 | 파일 |
|---|---|
| 요청 | `src/api/quizzes.js` — `generateQuizzes(postId, count)`, `gradeQuiz(quizId, answer)` (+ 7단계의 `getQuizzes`, 3단계의 `getPost`) |
| 화면 | `src/pages/QuizPage.jsx` |
| 조각 | `src/components/QuizQuestion.jsx`, `QuizProgress.jsx` |

- 문항별 상태(입력한 답, `correct`, `feedback`, `answer`)는 이 화면의 useState 에 둔다. 채점 기록을 불러올 API 가 없어서 새로고침하면 사라진다 (명세 그대로 둔다).
- `GET …/quizzes` 응답에 정답(`answer`)이 들어 있다. 채점 전에는 화면에 그리지 않는다.
- 정답이면 피드백 상자, 오답이면 모범 답안과 해설을 보여준다. "다시 풀기"는 해당 문항 상태만 초기화한다.
- 퀴즈가 0 개일 때만 생성 버튼을 보여준다. 본문을 빼고 보내 기본 3문항을 만든다 (0-1 #8). 생성하면 기존 퀴즈에 덧붙으므로, 이미 퀴즈가 있으면 생성 버튼을 보이지 않는다. 생성 중에는 버튼을 막아 두 번 요청되지 않게 한다.
- 채점 답은 `text/plain` 으로 원문을 보낸다 (`JSON.stringify` 하지 않음). 정답과 글자가 같으면 바로, 다르면 AI 가 몇 초 걸려 채점한다.
- 채점 응답의 `answer` 는 모범 답안이다. 오답일 때 이 값을 모범 답안으로 보여준다.
- 문항 유형, 힌트, 점수, 답안 글자 수 제한, "복습 완료하기" 기록은 만들지 않는다 (0-3). 하단 막대에는 진행 수와 "게시글로 돌아가기"만 둔다.

**완료 기준**: 전 문항을 풀어 정답·오답 표시가 맞는다. 진행 막대와 "N / M" 이 맞는다. 채점 중 버튼이 막혀 두 번 요청되지 않는다.

---

## 9단계. 마무리

- 모든 화면에 로딩·빈·오류 상태가 있는지 점검한다.
- 개발자 도구에서 `<html data-theme="dark">` 를 붙여 본다. 밝은 색이 남은 곳이 있으면 직접 적은 색이 있다는 뜻이다. 다크 테마용 분기 코드는 쓰지 않는다.
- 색 값·`font-size` 를 직접 적은 곳이 없는지 검색한다 (`#`, `rgb(`, `font-size:`).
- 간격이 `--spacing-*` 스케일 밖의 값을 쓰지 않는지 확인한다.
- 화면 폭 1200px 이상, 768px, 375px 에서 확인한다.

---

## 추가 기능: 다크 모드 (2026-12-01)

- 헤더의 버튼(`ThemeToggle`)으로 라이트/다크를 바꾼다.
- 색은 `src/tokens.css` 의 `:root`(라이트)와 `[data-theme="dark"]`(다크)를 그대로 쓴다. 바꾸는 것은 `<html>` 의 `data-theme` 와 `color-scheme` 뿐이다. 컴포넌트에 테마별 분기 코드는 없다.
- 처음에는 운영체제 설정을 따른다. 버튼으로 고르면 `localStorage` (`reviewhub.theme`)에 저장해 다음 방문에도 유지한다. 고른 적이 없으면 운영체제 설정이 바뀔 때 따라간다.
- 밝은 화면이 번쩍이지 않도록 `index.html` 의 인라인 스크립트가 React 보다 먼저 테마를 적용한다. 규칙을 바꾸면 `theme.js` 와 함께 고친다.

## 추가 기능: 본문 에디터 (Tiptap, 2026-12-01)

- 패키지: `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/markdown`, `@tiptap/extensions` — 모두 3.35.1 로 고정. AGENTS.md 에 예외로 적었다.
- 본문 저장 형식: 마크다운. 댓글은 계속 일반 텍스트.
- 서식: 제목 2단계(##, ###), 굵게, 기울임, 인라인 코드, 코드 블록, 글머리표·번호 목록, 인용, 링크.
  - 밑줄은 끈다 (마크다운 문법이 없어서 저장 때 사라진다).
  - 이미지·표는 넣지 않는다. 이미지 업로드 API 가 명세에 없다.
  - 링크는 http·https 주소만 허용한다.
- 상세 화면은 같은 확장 설정의 읽기 전용 에디터로 그린다. 정해 둔 노드에 없는 HTML 은 버려진다.
- 기존 글(일반 텍스트)은 서버 데이터를 바꾸지 않는다. 마크다운을 읽을 때 `breaks: true` 로 줄바꿈 한 번을 줄바꿈으로 읽어서 기존 글의 줄바꿈을 유지한다.
  - 기존 글에 `1. `, `- ` 로 시작하는 줄이 있으면 목록으로 보인다.
- 글자 수 검사(12000자)는 에디터가 내보낸 마크다운 기준이다 (마크다운 기호 포함).
- 에디터는 `React.lazy` 로 작성·수정 화면과 상세 본문에서만 불러온다.

## 단계마다 할 확인

```bash
npm run lint
npm run build
```

빌드가 통과해도 화면이 나온다는 뜻은 아니다. 단계마다 `npm run dev` 로 띄우고 백엔드를 켠 채 브라우저에서 "완료 기준"을 직접 해 본다.

## 파일 구성 (구현 결과)

```
src/
    api/
        client.js        axios 인스턴스 (baseURL '/api'), 응답 data 꺼내기, ApiError
        auth.js          로그인, 회원 가입, localStorage 저장·읽기
        categories.js    카테고리 (모듈 캐시, signal 없음, 실패는 캐시 안 함)
        posts.js         게시글 목록·상세·작성·수정·삭제, 요약
        comments.js      댓글 (수정은 text/plain)
        quizzes.js       퀴즈 목록·생성·채점 (채점은 text/plain)
    components/
        AppLayout, Header, Footer, RouteError, AuthProvider, RequireAuth,
        Button, TextField, Alert, Avatar, CategoryBadge, EmptyState, LoadingState, NotFoundPost,
        CategoryChips, PostCard, Pagination, PostForm,
        CommentSection, CommentForm, CommentItem,
        SummaryCard, QuizEntryCard, SideCard.module.css, QuizQuestion, QuizProgress,
        ThemeToggle,
        MarkdownEditor, EditorToolbar, MarkdownViewer (Tiptap, React.lazy 로 불러옴), MarkdownContent.module.css (본문 서식 공용)
        (각각 .jsx + .module.css)
        authContext.js   로그인 Context 와 useAuth (react-refresh 규칙 때문에 컴포넌트와 분리)
        format.js        날짜·상대 시간·이니셜·주소 숫자·URL 검사 (서버 요청 없음)
        limits.js        서버 길이 제한 상수 (제목 200, 본문 12000, 댓글 1000)
        theme.js         라이트/다크 테마 저장·적용 (<html data-theme>)
        markdownExtensions.js  Tiptap 확장 설정 (에디터·뷰어 공용, 링크 http·https 만, 제목 타입 클래스)
    pages/
        PostListPage, PostDetailPage, PostWritePage, QuizPage,
        LoginPage, SignupPage (AuthPage.module.css 공유), NotFoundPage
```

- `authContext.js`, `format.js`, `limits.js` 는 컴포넌트가 아니지만 주소에 대응하지 않으므로 AGENTS.md 의 폴더 규칙에 따라 `components/` 에 두었다.
- 브라우저 확인은 헤드리스 Edge 로 했다: 데스크톱 1280px, 모바일 375px, 다크 테마(`data-theme="dark"`).
