import { useEffect, useRef, useState } from 'react';
import { summarizePost } from '../api/posts.js';
import Button from './Button.jsx';
import styles from './SideCard.module.css';

// summary 는 줄바꿈으로 나뉜 문자열이다. 줄마다 앞뒤 공백(줄 끝 공백 두 칸 포함)을 지운다.
function toLines(summary) {
  return (summary ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

// AI 3줄 요약. 부를 때마다 서버가 새로 생성하고 약 18초 걸려서 (docs/API.md 7.8)
// 화면을 열 때 자동으로 부르지 않고 버튼을 눌렀을 때만 부른다.
export default function SummaryCard({ postId }) {
  const [state, setState] = useState({ status: 'idle' });
  const controllerRef = useRef(null);

  // 화면을 떠나면 진행 중인 요청을 취소한다.
  useEffect(() => () => controllerRef.current?.abort(), []);

  async function handleGenerate() {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setState({ status: 'loading' });
    try {
      const data = await summarizePost(postId, { signal: controller.signal });
      setState({ status: 'success', lines: toLines(data.summary) });
    } catch (error) {
      if (!error.canceled) setState({ status: 'error', message: error.message });
    }
  }

  return (
    <section className={styles.card} aria-labelledby="summary-title" aria-busy={state.status === 'loading'}>
      <h2 id="summary-title" className="headline1-bold">
        AI 3줄 핵심 요약
      </h2>

      {state.status === 'idle' && (
        <>
          <p className={`${styles.text} body2`}>
            AI 가 본문을 읽고 핵심을 3줄로 정리합니다. 20초 정도 걸립니다.
          </p>
          <Button variant="secondary" onClick={handleGenerate}>
            요약 만들기
          </Button>
        </>
      )}

      {state.status === 'loading' && (
        <p className={`${styles.text} body2`} role="status">
          <span className={styles.spinner} aria-hidden="true" />
          AI 가 요약을 만들고 있습니다…
        </p>
      )}

      {state.status === 'error' && (
        <>
          <p className={`${styles.error} body2`} role="alert">
            {state.message}
          </p>
          <Button variant="secondary" onClick={handleGenerate}>
            다시 시도
          </Button>
        </>
      )}

      {state.status === 'success' && (
        <>
          <ol className={styles.lines}>
            {state.lines.map((line, index) => (
              <li key={index} className={styles.line}>
                <span className={`${styles.number} caption1-bold`}>{index + 1}</span>
                <span className="body2">{line}</span>
              </li>
            ))}
          </ol>
          <Button variant="ghost" onClick={handleGenerate}>
            다시 만들기
          </Button>
        </>
      )}
    </section>
  );
}
