import Button from './Button.jsx';
import EmptyState from './EmptyState.jsx';

// 없는 게시글 주소일 때 상세·수정·퀴즈 화면이 함께 쓴다.
export default function NotFoundPost() {
  return (
    <EmptyState
      title="게시글을 찾을 수 없습니다"
      description="삭제되었거나 주소가 잘못되었습니다."
      action={<Button to="/posts">게시글 목록으로</Button>}
    />
  );
}
