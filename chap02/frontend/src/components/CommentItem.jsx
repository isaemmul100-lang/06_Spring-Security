import { useState } from 'react';
import { deleteComment, updateComment } from '../api/comments.js';
import Alert from './Alert.jsx';
import Avatar from './Avatar.jsx';
import Button from './Button.jsx';
import TextField from './TextField.jsx';
import { useAuth } from './authContext.js';
import { formatRelativeTime } from './format.js';
import { COMMENT_MAX } from './limits.js';
import styles from './CommentItem.module.css';

// 댓글 하나. 수정·삭제는 댓글 작성자에게만 보인다 (서버는 작성자를 검사하지 않는다).
// 답글 기능은 명세에 없어서 넣지 않는다.
export default function CommentItem({ comment, isPostAuthor, onUpdated, onDeleted }) {
  const { member } = useAuth();
  const isMine = member?.id === comment.author?.id;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.body);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const edited = comment.updatedAt && comment.updatedAt !== comment.createdAt;

  async function handleSave() {
    if (!draft.trim()) {
      setError('댓글 내용을 입력해주세요.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const updated = await updateComment(comment.id, draft.trim());
      onUpdated(updated);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('이 댓글을 삭제할까요?')) return;
    setBusy(true);
    setError('');
    try {
      await deleteComment(comment.id);
      onDeleted();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <li className={styles.item}>
      <Avatar name={comment.author?.nickname} />
      <div className={styles.content}>
        <div className={styles.meta}>
          <span className="label1-bold">{comment.author?.nickname}</span>
          {isPostAuthor && <span className={`${styles.badge} caption1-bold`}>작성자</span>}
          <time className={`${styles.time} caption1`} dateTime={comment.createdAt}>
            {formatRelativeTime(comment.createdAt)}
            {edited && ' · 수정됨'}
          </time>
          {isMine && !editing && (
            <div className={styles.actions}>
              <button
                type="button"
                className={`${styles.textButton} caption1`}
                onClick={() => {
                  setDraft(comment.body);
                  setEditing(true);
                }}
                disabled={busy}
              >
                수정
              </button>
              <button
                type="button"
                className={`${styles.textButton} caption1`}
                onClick={handleDelete}
                disabled={busy}
              >
                삭제
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <div className={styles.editor}>
            <TextField
              multiline
              rows={3}
              aria-label="댓글 수정"
              value={draft}
              maxLength={COMMENT_MAX}
              showCount
              onChange={(event) => {
                setDraft(event.target.value);
                setError('');
              }}
            />
            <div className={styles.editorActions}>
              <Button variant="ghost" onClick={() => setEditing(false)} disabled={busy}>
                취소
              </Button>
              <Button onClick={handleSave} disabled={busy}>
                {busy ? '저장 중…' : '저장'}
              </Button>
            </div>
          </div>
        ) : (
          <p className={`${styles.body} body2`}>{comment.body}</p>
        )}
        <Alert>{error}</Alert>
      </div>
    </li>
  );
}
