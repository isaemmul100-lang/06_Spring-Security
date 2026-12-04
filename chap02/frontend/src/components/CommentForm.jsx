import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { createComment } from '../api/comments.js';
import Alert from './Alert.jsx';
import Button from './Button.jsx';
import TextField from './TextField.jsx';
import { COMMENT_MAX } from './limits.js';
import { useAuth } from './authContext.js';
import styles from './CommentForm.module.css';

export default function CommentForm({ postId, onCreated }) {
  const { member } = useAuth();
  const location = useLocation();
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!member) {
    return (
      <div className={`${styles.box} ${styles.guest} body2`}>
        댓글을 남기려면{' '}
        <Link to="/login" state={{ from: location.pathname }} className={styles.link}>
          로그인
        </Link>
        해 주세요.
      </div>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!body.trim()) {
      setError('댓글 내용을 입력해주세요.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await createComment(postId, { authorId: member.id, body: body.trim() });
      setBody('');
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.box} onSubmit={handleSubmit} noValidate>
      <p className={`${styles.writer} label1-bold`}>{member.nickname}</p>
      <TextField
        multiline
        rows={3}
        aria-label="댓글 내용"
        placeholder="학습 내용에 대한 질문이나 피드백을 남겨 보세요."
        value={body}
        maxLength={COMMENT_MAX}
        showCount
        onChange={(event) => {
          setBody(event.target.value);
          setError('');
        }}
      />
      <Alert>{error}</Alert>
      <div className={styles.actions}>
        <Button type="submit" disabled={submitting}>
          {submitting ? '등록 중…' : '댓글 등록'}
        </Button>
      </div>
    </form>
  );
}
