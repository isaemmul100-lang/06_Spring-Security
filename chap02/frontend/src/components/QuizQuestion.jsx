import { useState } from 'react';
import { gradeQuiz } from '../api/quizzes.js';
import Alert from './Alert.jsx';
import Button from './Button.jsx';
import TextField from './TextField.jsx';
import styles from './QuizQuestion.module.css';

// 문항 하나. 모범 답안(quiz.answer)은 목록 응답에 들어 있지만 채점 전에는 그리지 않는다.
// grade: 채점 결과 { submitted, correct, feedback, answer } 또는 undefined
export default function QuizQuestion({ quiz, number, grade, onGraded, onReset }) {
  const [draft, setDraft] = useState('');
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const answer = draft.trim();
    if (!answer) {
      setError('답을 입력해주세요.');
      return;
    }
    setGrading(true);
    setError('');
    try {
      const result = await gradeQuiz(quiz.id, answer);
      // 채점 응답에는 사용자가 낸 답이 없어서 화면이 들고 있는다.
      onGraded(quiz.id, {
        submitted: answer,
        correct: result.correct,
        feedback: result.feedback,
        answer: result.answer,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setGrading(false);
    }
  }

  function handleRetry() {
    setDraft('');
    setError('');
    onReset(quiz.id);
  }

  let status = { label: '풀이 전', className: styles.statusIdle };
  if (grading) status = { label: '채점 중…', className: styles.statusIdle };
  else if (grade?.correct) status = { label: '정답', className: styles.statusCorrect };
  else if (grade) status = { label: '오답', className: styles.statusWrong };

  return (
    <article
      id={`quiz-${quiz.id}`}
      className={`${styles.card} ${!grade ? styles.active : ''}`}
      aria-labelledby={`quiz-${quiz.id}-question`}
    >
      <div className={styles.head}>
        <span className={`${styles.number} label2-bold`}>Q{number}</span>
        <span className={`${styles.status} ${status.className} label2-bold`}>{status.label}</span>
      </div>
      <h2 id={`quiz-${quiz.id}-question`} className={`${styles.question} headline1-bold`}>
        {quiz.question}
      </h2>

      {!grade && (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextField
            label="내 답안"
            multiline
            rows={3}
            placeholder="답을 입력하세요"
            value={draft}
            disabled={grading}
            onChange={(event) => {
              setDraft(event.target.value);
              setError('');
            }}
            hint="정답과 글자가 같으면 바로, 다르면 AI 가 뜻을 보고 채점합니다. 몇 초 걸릴 수 있습니다."
          />
          <Alert>{error}</Alert>
          <div className={styles.actions}>
            <Button type="submit" disabled={grading}>
              {grading ? '채점 중…' : '답안 제출 및 채점'}
            </Button>
          </div>
        </form>
      )}

      {grade && (
        <div className={styles.result}>
          <div>
            <p className={`${styles.label} label2-bold`}>제출한 답안</p>
            <p
              className={`${styles.submitted} ${grade.correct ? '' : styles.wrongAnswer} body2`}
            >
              {grade.submitted}
            </p>
          </div>

          {grade.correct ? (
            <div className={`${styles.feedback} ${styles.feedbackCorrect}`}>
              <p className={`${styles.feedbackTitle} label1-bold`}>AI 채점 결과</p>
              <p className="body2">{grade.feedback}</p>
            </div>
          ) : (
            <div className={`${styles.feedback} ${styles.feedbackWrong}`}>
              <p className={`${styles.feedbackTitle} label1-bold`}>모범 답안</p>
              <p className="headline2-bold">{grade.answer}</p>
              <p className={`${styles.feedbackTitle} ${styles.spaced} label1-bold`}>해설</p>
              <p className="body2">{grade.feedback}</p>
            </div>
          )}

          <div className={styles.actions}>
            <Button variant="secondary" onClick={handleRetry}>
              다시 풀기
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}
