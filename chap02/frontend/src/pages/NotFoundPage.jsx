import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function NotFoundPage() {
  return (
    <EmptyState
      title="페이지를 찾을 수 없습니다"
      description="주소가 바뀌었거나 없는 페이지입니다."
      action={<Button to="/posts">게시글 목록으로</Button>}
    />
  );
}
