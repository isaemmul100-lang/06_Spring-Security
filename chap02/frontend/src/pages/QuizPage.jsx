import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getPost } from "../api/posts.js";
import { generateQuizzes, getQuizzes } from "../api/quizzes.js";
import Alert from "../components/Alert.jsx";
import Button from "../components/Button.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import NotFoundPost from "../components/NotFoundPost.jsx";
import QuizProgress from "../components/QuizProgress.jsx";
import QuizQuestion from "../components/QuizQuestion.jsx";
import { parsePositiveInt } from "../components/format.js";
import styles from "./QuizPage.module.css";
// AI 문제 생성은 ADMIN만 가능
import { useAuth } from "../components/authContext.js";
import { isAdmin } from "../api/auth.js";

export default function QuizPage() {
  const params = useParams();
  const postId = parsePositiveInt(params.postId);
  if (postId === null) return <NotFoundPost />;
  return <QuizSession key={postId} postId={postId} />;
}

// 채점 결과는 이 화면의 state 에만 둔다. 채점 기록을 불러오는 API 가 없어서
// 새로고침하면 사라진다 (docs/API.md 7.9).
function QuizSession({ postId }) {
  const [retry, setRetry] = useState(0);
  const requestKey = `${postId}|${retry}`;
  const [result, setResult] = useState({ key: null });
  const loading = result.key !== requestKey;
  const [grades, setGrades] = useState({});
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");
  const { member } = useAuth();
  const canGenerate = isAdmin(member);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([
      getPost(postId, { signal }),
      getQuizzes(postId, { signal }),
    ]).then(
      ([post, quizzes]) => setResult({ key: requestKey, post, quizzes }),
      (error) => {
        if (!error.canceled) setResult({ key: requestKey, error });
      },
    );
    return () => controller.abort();
  }, [requestKey, postId]);

  if (loading) return <LoadingState />;
  if (result.error?.status === 404) return <NotFoundPost />;
  if (result.error) {
    return (
      <EmptyState
        title="퀴즈를 불러오지 못했습니다"
        description={result.error.message}
        action={
          <Button variant="secondary" onClick={() => setRetry((n) => n + 1)}>
            다시 시도
          </Button>
        }
      />
    );
  }

  const { post, quizzes } = result;
  const total = quizzes.length;
  const doneCount = quizzes.filter((quiz) => grades[quiz.id]).length;
  const correctCount = quizzes.filter(
    (quiz) => grades[quiz.id]?.correct,
  ).length;

  // 퀴즈가 없을 때만 만든다. 만들면 기존 퀴즈에 덧붙기 때문이다 (본문 없이 보내면 3문항).
  async function handleGenerate() {
    setGenerating(true);
    setGenerateError("");
    try {
      const created = await generateQuizzes(postId);
      setResult((prev) => ({
        ...prev,
        quizzes: [...prev.quizzes, ...created],
      }));
    } catch (error) {
      setGenerateError(error.message);
    } finally {
      setGenerating(false);
    }
  }

  function handleGraded(quizId, grade) {
    setGrades((prev) => ({ ...prev, [quizId]: grade }));
  }

  function handleReset(quizId) {
    setGrades((prev) => {
      const next = { ...prev };
      delete next[quizId];
      return next;
    });
  }

  return (
    <div className={styles.page}>
      <section className={styles.header}>
        <Link
          to={`/posts/${post.id}`}
          className={`${styles.postLink} label1-bold`}
        >
          ← [{post.category?.name}] {post.title}
        </Link>
        <div className={styles.titleRow}>
          <h1 className="title3-bold">AI 퀴즈 세션</h1>
          {total > 0 && (
            <span className={`${styles.counter} label1-bold`}>
              {doneCount} / {total} 문항 완료
            </span>
          )}
        </div>
        {total > 0 && <QuizProgress done={doneCount} total={total} />}
      </section>

      {total === 0 ? (
        <EmptyState
          title="아직 퀴즈가 없습니다"
          description={
            !canGenerate
              ? "퀴즈는 관리자가 만들 수 있습니다. 관리자가 만들면 문제를 여기서 풀 수 있습니다."
              : generating
                ? "AI 가 본문을 읽고 문제를 만들고 있습니다. 10초 정도 걸립니다…"
                : "본문을 바탕으로 AI 가 복습 퀴즈 3문제를 만듭니다."
          }
          action={
            canGenerate /* canGenerate 만 true일 때 위에가 실행 */ && (
              <div className={styles.generate}>
                <Button onClick={handleGenerate} disabled={generating}>
                  {generating ? "만드는 중…" : "AI 로 퀴즈 3문제 만들기"}
                </Button>
                <Alert>{generateError}</Alert>
              </div>
            )
          }
        />
      ) : (
        <div className={styles.layout}>
          <div className={styles.questions}>
            {quizzes.map((quiz, index) => (
              <QuizQuestion
                key={quiz.id}
                quiz={quiz}
                number={index + 1}
                grade={grades[quiz.id]}
                onGraded={handleGraded}
                onReset={handleReset}
              />
            ))}
          </div>

          <aside className={styles.aside}>
            <div className={styles.asideHead}>
              <h2 className="headline1-bold">진행 현황</h2>
              <span className={`${styles.asideCount} label2-bold`}>
                정답 {correctCount} / {total}
              </span>
            </div>
            <ol className={styles.statusList}>
              {quizzes.map((quiz, index) => {
                const grade = grades[quiz.id];
                let label = "풀이 전";
                let className = styles.idle;
                if (grade?.correct) {
                  label = "정답";
                  className = styles.correct;
                } else if (grade) {
                  label = "오답";
                  className = styles.wrong;
                }
                return (
                  <li key={quiz.id}>
                    <a
                      href={`#quiz-${quiz.id}`}
                      className={`${styles.statusItem} label1`}
                    >
                      <span>Q{index + 1}</span>
                      <span className={`${className} label1-bold`}>
                        {label}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      )}

      {total > 0 && (
        <div className={styles.bottomBar}>
          <p className="label1-bold">
            {doneCount === total
              ? `모든 문항을 풀었습니다. 정답 ${correctCount}개`
              : `${total - doneCount}문항 남았습니다`}
          </p>
          <Button
            to={`/posts/${post.id}`}
            variant={doneCount === total ? "primary" : "secondary"}
          >
            게시글로 돌아가기
          </Button>
        </div>
      )}
    </div>
  );
}
