// 화면에 보여줄 값을 다듬는 함수 모음 (서버 요청 없음).

// 서버 날짜는 시간대 표기 없이 한국 시간으로 온다 (예: 2026-10-30T13:00:00).
// new Date() 는 이를 브라우저 현지 시간으로 읽는다 (docs/API.md 7.10).
function toDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// 2026.10.30
export function formatDate(value) {
  const date = toDate(value);
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

// 방금 전 / 5분 전 / 3시간 전 / 2일 전 / 2026.10.30
export function formatRelativeTime(value, now = Date.now()) {
  const date = toDate(value);
  if (!date) return '';
  const minutes = Math.floor((now - date.getTime()) / 60000);
  if (minutes < 1) return '방금 전';
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}일 전`;
  return formatDate(value);
}

// 아바타에 넣을 첫 글자
export function initialOf(name) {
  return name ? Array.from(name.trim())[0] ?? '?' : '?';
}

// 주소의 숫자 값(postId, page 등)을 양의 정수로 읽는다. 아니면 null.
export function parsePositiveInt(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

// http·https 주소일 때만 true. 서버가 referenceUrl 을 검사하지 않으므로 링크로 만들기 전에 확인한다.
export function isHttpUrl(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
