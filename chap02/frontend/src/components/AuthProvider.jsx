import { useMemo, useState } from 'react';
import {
  clearStoredMember,
  loadStoredMember,
  login as requestLogin,
  storeLogin,
} from '../api/auth.js';
import { AuthContext } from './authContext.js';
import { storeAccessToken } from '../api/tokenStorage.js';

// 로그인 정보는 localStorage 에 저장한다 (저장·읽기는 api/auth.js 가 한다).
// 처음 뜰 때 저장된 값을 읽어서 새로고침해도 로그인이 유지된다.
export default function AuthProvider({ children }) {
  const [member, setMember] = useState(loadStoredMember);

  const value = useMemo(
    () => ({
      member,
      async login(credentials) {
        const data = await requestLogin(credentials);
        // 응답의 accessToken과 Member을 함께 저장
        storeLogin(data);
        return data;
      },
      logout() {
        clearStoredMember();
        setMember(null);
      },
    }),
    [member],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
