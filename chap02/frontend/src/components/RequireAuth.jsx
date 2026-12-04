import { Navigate, useLocation } from 'react-router';
import { useAuth } from './authContext.js';

// 로그인해야 쓸 수 있는 화면을 감싼다. 로그인하지 않았으면 /login 으로 보내고,
// 로그인 후 돌아올 주소를 state.from 에 담는다.
export default function RequireAuth({ children }) {
  const { member } = useAuth();
  const location = useLocation();

  if (!member) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return children;
}
