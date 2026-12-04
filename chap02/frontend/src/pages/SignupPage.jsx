import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { register } from '../api/auth.js';
import Alert from '../components/Alert.jsx';
import Button from '../components/Button.jsx';
import TextField from '../components/TextField.jsx';
import { useAuth } from '../components/authContext.js';
import styles from './AuthPage.module.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 서버는 회원 가입 값을 검사하지 않는다 (빈 값으로도 가입됨, docs/API.md 7.5).
// 그래서 화면에서 반드시 검사한다.
function validate({ email, nickname, password }) {
  const errors = {};
  if (!email.trim()) errors.email = '이메일을 입력해주세요.';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = '이메일 형식이 올바르지 않습니다.';
  if (!nickname.trim()) errors.nickname = '닉네임을 입력해주세요.';
  if (!password) errors.password = '비밀번호를 입력해주세요.';
  else if (password.trim() !== password) errors.password = '비밀번호 앞뒤에 공백을 넣을 수 없습니다.';
  return errors;
}

export default function SignupPage() {
  const { member } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: '', nickname: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (member) return <Navigate to="/posts" replace />;

  function change(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setSubmitError('');
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const email = values.email.trim();
      await register({ email, nickname: values.nickname.trim(), password: values.password });
      navigate('/login', { replace: true, state: { registered: true, email } });
    } catch (error) {
      setSubmitError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <section className={styles.card}>
        <div className={styles.heading}>
          <h1 className="title3-bold">회원 가입</h1>
          <p className={`${styles.subtitle} body2`}>학습 기록을 남기고 복습을 시작해 보세요.</p>
        </div>

        <Alert>{submitError}</Alert>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextField
            label="이메일"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={change}
            error={errors.email}
          />
          <TextField
            label="닉네임"
            name="nickname"
            autoComplete="nickname"
            value={values.nickname}
            onChange={change}
            error={errors.nickname}
          />
          <TextField
            label="비밀번호"
            name="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={change}
            error={errors.password}
          />
          <Button type="submit" className={styles.submit} disabled={submitting}>
            {submitting ? '가입 중…' : '가입하기'}
          </Button>
        </form>

        <p className={`${styles.switch} label1`}>
          이미 회원이신가요? <Link to="/login">로그인</Link>
        </p>
      </section>
    </div>
  );
}
