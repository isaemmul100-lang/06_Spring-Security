import { useEffect, useRef, useState } from 'react'
import { summarizePost } from '../../api/posts.js'
import styles from './SummaryCard.module.css'

function SummaryCard({ postId }) {
  const [summary, setSummary] = useState(null)
  const [status, setStatus] = useState('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const controllerRef = useRef(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  async function handleGenerate() {
    if (status === 'loading') return

    const controller = new AbortController()
    controllerRef.current = controller
    setStatus('loading')
    setErrorMessage('')

    try {
      const data = await summarizePost(postId, { signal: controller.signal })
      setSummary(data)
      setStatus('success')
    } catch (error) {
      if (!controller.signal.aborted) {
        setErrorMessage(error.message)
        setStatus('error')
      }
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null
    }
  }

  return (
    <aside className={styles.card} aria-labelledby="summary-title">
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <h2 id="summary-title" className="heading2">AI 핵심 요약</h2>
          <span className={`${styles.status} caption2`} data-status={status}>
            {status === 'loading' ? '생성 중' : status === 'success' ? '생성 완료' : '요청 대기'}
          </span>
        </div>
        {!summary && <button className={styles.generateButton} type="button" onClick={handleGenerate} disabled={status === 'loading'}>
          {status === 'loading' ? '생성 중…' : '요약 생성'}
        </button>}
      </div>

      {errorMessage && <p className={`${styles.error} label1`} role="alert">{errorMessage}</p>}

      {summary && (
        <section className={styles.result} aria-label="AI 요약 결과">
          <div className={styles.resultMeta}>
            <span className="caption1">AI DIGEST</span>
          </div>
          <h3 className="headline1">{summary.title}</h3>
          <p className="body2-reading">{summary.summary}</p>
        </section>
      )}

      {summary && <button className={styles.generateButton} type="button" onClick={handleGenerate} disabled={status === 'loading'}>
        {status === 'loading' ? '생성 중…' : '다시 생성'}
      </button>}
    </aside>
  )
}

export default SummaryCard
