import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import Alert from '../components/Alert.jsx';
import Button from '../components/Button.jsx';
import TextField from '../components/TextField.jsx';
import { useAuth } from '../components/authContext.js';
import styles from './AuthPage.module.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = '이메일을 입력해주세요.';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = '이메일 형식이 올바르지 않습니다.';
  if (!password) errors.password = '비밀번호를 입력해주세요.';
  return errors;
}

export default function LoginPage() {
  const { member, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/posts';
  const registered = location.state?.registered === true;

  const [values, setValues] = useState({ email: location.state?.email ?? '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 이미 로그인했으면 돌아갈 곳으로 보낸다. (로그인 직후에는 아래 handleSubmit 이 이동한다)
  if (member && !submitting) return <Navigate to={from} replace />;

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
      await login({ email: values.email.trim(), password: values.password });
      navigate(from, { replace: true });
    } catch (error) {
      setSubmitError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <section className={styles.card}>
        <div className={styles.heading}>
          <h1 className="title3-bold">로그인</h1>
          <p className={`${styles.subtitle} body2`}>복습노트에 오신 것을 환영합니다.</p>
        </div>

        {registered && <Alert variant="success">회원 가입이 끝났습니다. 로그인해 주세요.</Alert>}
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
            label="비밀번호"
            name="password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={change}
            error={errors.password}
          />
          <Button type="submit" className={styles.submit} disabled={submitting}>
            {submitting ? '로그인 중…' : '로그인'}
          </Button>
        </form>

        <p className={`${styles.switch} label1`}>
          아직 회원이 아니신가요? <Link to="/signup">회원 가입</Link>
        </p>
      </section>
    </div>
  );
}
