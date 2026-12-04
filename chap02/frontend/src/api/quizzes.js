import client from './client.js';

export function getQuizzes(postId, { signal } = {}) {
  return client.get(`/posts/${postId}/quizzes`, { signal });
}

// 본문을 비워 보내면 서버가 3문항을 만든다. 만든 문항은 기존 퀴즈에 덧붙는다 (docs/API.md 7.9).
// 응답은 이번에 새로 만든 문항만 담는다.
export function generateQuizzes(postId) {
  return client.post(`/posts/${postId}/quizzes`);
}

// 답은 문자열 하나. 일반 텍스트로 보낸다 (JSON.stringify 하지 않음).
// 응답: { quizId, correct, feedback, answer(모범 답안), gradeBy }
export function gradeQuiz(quizId, answer) {
  return client.post(`/quizzes/${quizId}/grade`, answer, {
    headers: { 'Content-Type': 'text/plain' },
  });
}
