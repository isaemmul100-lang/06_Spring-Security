import { isRouteErrorResponse, useRouteError } from 'react-router';
import AppLayout from './AppLayout.jsx';
import Button from './Button.jsx';
import EmptyState from './EmptyState.jsx';

// 라우트에서 처리하지 못한 오류가 났을 때 보여주는 화면.
export default function RouteError() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <AppLayout>
      <EmptyState
        title={notFound ? '페이지를 찾을 수 없습니다' : '화면을 표시하지 못했습니다'}
        description={
          notFound ? '주소가 바뀌었거나 없는 페이지입니다.' : '잠시 후 다시 시도해주세요.'
        }
        action={<Button to="/posts">게시글 목록으로</Button>}
      />
    </AppLayout>
  );
}
