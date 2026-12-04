import { lazy, Suspense, useCallback, useId, useState } from 'react';
import Alert from './Alert.jsx';
import Button from './Button.jsx';
import TextField from './TextField.jsx';
import { isHttpUrl } from './format.js';
import { CONTENT_MAX, TITLE_MAX } from './limits.js';
import LoadingState from './LoadingState.jsx';
import styles from './PostForm.module.css';

// Tiptap 은 이 화면에서만 필요하므로 따로 불러온다.
const MarkdownEditor = lazy(() => import('./MarkdownEditor.jsx'));

// 서버 제한과 같은 기준으로 검사한다 (docs/API.md 7.5). 본문 길이는 마크다운 기호를 포함한 길이다.
// referenceUrl 은 서버가 검사하지 않으므로 여기서 http·https 주소인지 확인한다.
function validate(values) {
  const errors = {};
  if (!values.categoryId) errors.categoryId = '카테고리를 골라주세요.';
  const title = values.title.trim();
  if (!title) errors.title = '제목을 입력해주세요.';
  else if (title.length > TITLE_MAX) errors.title = `제목은 ${TITLE_MAX}자 이하로 입력해주세요.`;
  const content = values.content.trim();
  if (!content) errors.content = '본문을 입력해주세요.';
  else if (content.length > CONTENT_MAX) errors.content = `본문은 ${CONTENT_MAX.toLocaleString()}자 이하로 입력해주세요.`;
  const url = values.referenceUrl.trim();
  if (url && !isHttpUrl(url)) errors.referenceUrl = 'http:// 또는 https:// 로 시작하는 주소를 입력해주세요.';
  return errors;
}

function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

// 게시글 작성·수정 폼. 제출 값: { categoryId, title, content, referenceUrl }
export default function PostForm({ initialValues, categories, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const contentMessageId = useId();

  // 에디터는 마크다운 문자열을 넘겨준다.
  const changeContent = useCallback((markdown) => {
    setValues((prev) => ({ ...prev, content: markdown }));
    setErrors((prev) => ({ ...prev, content: undefined }));
  }, []);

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
      await onSubmit({
        categoryId: Number(values.categoryId),
        title: values.title.trim(),
        content: values.content.trim(),
        referenceUrl: values.referenceUrl.trim(),
      });
    } catch (error) {
      setSubmitError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor="post-category" className="label1-bold">
          카테고리
        </label>
        <select
          id="post-category"
          name="categoryId"
          className={`${styles.select} ${errors.categoryId ? styles.invalid : ''} body2`}
          value={values.categoryId}
          onChange={change}
          aria-invalid={errors.categoryId ? true : undefined}
        >
          <option value="">카테고리 선택</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>
        {errors.categoryId && <p className={`${styles.error} caption1`}>{errors.categoryId}</p>}
      </div>

      <TextField
        label="제목"
        name="title"
        placeholder="학습한 주제나 개념의 핵심 제목을 입력하세요"
        value={values.title}
        maxLength={TITLE_MAX}
        showCount
        onChange={change}
        error={errors.title}
      />

      <TextField
        label="참고 링크 (선택)"
        name="referenceUrl"
        type="url"
        placeholder="https://"
        value={values.referenceUrl}
        onChange={change}
        error={errors.referenceUrl}
      />

      <div className={styles.field}>
        <span className="label1-bold" aria-hidden="true">
          본문
        </span>
        <Suspense fallback={<LoadingState message="에디터를 불러오는 중입니다…" />}>
          <MarkdownEditor
            initialValue={initialValues.content}
            onChange={changeContent}
            label="본문"
            placeholder="오늘 공부한 핵심 개념을 자신의 말로 풀어서 기록해 보세요."
            invalid={Boolean(errors.content)}
            describedBy={contentMessageId}
          />
        </Suspense>
        <p id={contentMessageId} className={`${errors.content ? styles.error : styles.hint} caption1`}>
          {errors.content ||
            `${values.content.length.toLocaleString()} / ${CONTENT_MAX.toLocaleString()}자 · ${countWords(values.content).toLocaleString()} 단어 · 마크다운으로 저장됩니다`}
        </p>
      </div>

      <Alert>{submitError}</Alert>

      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          취소
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? '저장 중…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
