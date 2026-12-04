import { createContext, useContext } from 'react';

// 로그인한 회원 정보를 여러 화면이 함께 쓰기 위한 Context (라이브러리 아님).
// 값은 AuthProvider 가 채운다: { member, login(credentials), logout() }
export const AuthContext = createContext(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth 는 AuthProvider 안에서만 쓸 수 있습니다.');
  return value;
}
