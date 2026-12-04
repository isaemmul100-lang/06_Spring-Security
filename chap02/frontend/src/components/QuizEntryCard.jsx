import { useEffect, useState } from 'react';
import { getQuizzes } from '../api/quizzes.js';
import Button from './Button.jsx';
import styles from './SideCard.module.css';

// 퀴즈 바로가기 카드. 문항 수만 보여주고 풀이는 퀴즈 화면에서 한다.
export default function QuizEntryCard({ postId }) {
  const [result, setResult] = useState({ postId: null });
  const loading = result.postId !== postId;

  useEffect(() => {
    const controller = new AbortController();
    getQuizzes(postId, { signal: controller.signal }).then(
      (quizzes) => setResult({ postId, count: quizzes.length }),
      (error) => {
        if (!error.canceled) setResult({ postId, error });
      },
    );
    return () => controller.abort();
  }, [postId]);

  let description = '퀴즈 정보를 불러오는 중입니다…';
  if (!loading && result.error) description = '퀴즈 정보를 불러오지 못했습니다.';
  else if (!loading && result.count > 0) description = `${result.count}문제가 준비되어 있습니다. 풀면서 이해도를 확인해 보세요.`;
  else if (!loading) description = '아직 퀴즈가 없습니다. 퀴즈 화면에서 AI 로 3문제를 만들 수 있습니다.';

  return (
    <section className={`${styles.card} ${styles.brand}`} aria-labelledby="quiz-entry-title">
      <h2 id="quiz-entry-title" className="headline1-bold">
        AI 복습 퀴즈
      </h2>
      <p className={`${styles.text} body2`}>{description}</p>
      <Button to={`/posts/${postId}/quiz`} variant="primary">
        {!loading && result.count === 0 ? '퀴즈 만들러 가기' : '복습 퀴즈 풀기'}
      </Button>
    </section>
  );
}
