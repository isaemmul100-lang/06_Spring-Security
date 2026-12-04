import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { generateQuizzes, getQuizzes, gradeQuiz } from '../../api/quizzes.js'
import styles from './QuizCard.module.css'

function QuizCard({ postId }) {
  const [quizzes, setQuizzes] = useState([])
  const [answers, setAnswers] = useState({})
  const [grades, setGrades] = useState({})
  const [gradingId, setGradingId] = useState(null)
  const textareaRefs = useRef({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getQuizzes(postId, { signal: controller.signal })
      .then((data) => setQuizzes(Array.isArray(data) ? data : []))
      .catch(() => {})
    return () => controller.abort()
  }, [postId])

  async function handleGenerate() {
    setIsGenerating(true)
    setErrorMessage('')
    try {
      await generateQuizzes(postId, 3)
      const data = await getQuizzes(postId)
      setQuizzes(Array.isArray(data) ? data.slice(0, 3) : [])
    } catch (error) {
      setErrorMessage(error.message)
      setIsGenerating(false)
      return
    }
    setIsGenerating(false)
  }

  async function handleGrade(quizId) {
    const answer = (answers[quizId] ?? '').trim()
    if (!answer) return
    setGradingId(quizId)
    try {
      const result = await gradeQuiz(quizId, answer)
      setGrades((current) => ({ ...current, [quizId]: result }))
    } catch {
      // 채점 실패 시 기존 입력 상태를 유지한다.
    } finally {
      setGradingId(null)
    }
  }

  function handleAnswerChange(quizId, value) {
    setAnswers((current) => ({ ...current, [quizId]: value }))
    const textarea = textareaRefs.current[quizId]
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${textarea.scrollHeight}px`
    }
  }

  return (
    <aside className={styles.card} aria-labelledby="quiz-card-title">
      <div className={styles.header}>
        <h2 id="quiz-card-title" className="heading2">AI 퀴즈</h2>
        <Link className={styles.quizScreenLink} to={`/posts/${postId}/quizzes`}>→ 퀴즈 화면</Link>
      </div>
      {!quizzes.length && !isGenerating && <button className={styles.generateButton} type="button" onClick={handleGenerate}>AI 퀴즈 생성</button>}
      {isGenerating && <p className={`${styles.loading} caption1`}>AI 퀴즈 생성중...</p>}
      {errorMessage && <p className={`${styles.error} label1`} role="alert">{errorMessage}</p>}
      {quizzes.length > 0 && (
        <ol className={styles.list}>
          {quizzes.slice(0, 3).map((quiz, index) => (
            <li className={styles.item} key={quiz.id}>
              <strong>Q{index + 1}. {quiz.question}</strong>
              <textarea
                value={answers[quiz.id] ?? ''}
                ref={(element) => { textareaRefs.current[quiz.id] = element }}
                onChange={(event) => handleAnswerChange(quiz.id, event.target.value)}
                placeholder="답안을 입력하세요."
                rows="2"
              />
              <div className={styles.gradeRow}>
                {grades[quiz.id] && <span className={grades[quiz.id].correct ? styles.correct : styles.incorrect}>{grades[quiz.id].correct ? '정답입니다.' : '오답입니다.'}</span>}
                <button className={styles.gradeButton} type="button" onClick={() => handleGrade(quiz.id)} disabled={gradingId === quiz.id || !(answers[quiz.id] ?? '').trim()}>
                  {gradingId === quiz.id ? '확인 중…' : '정답'}
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </aside>
  )
}

export default QuizCard
