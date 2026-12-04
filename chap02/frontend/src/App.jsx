import { createBrowserRouter, Navigate } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import AppLayout from './components/AppLayout.jsx';
import AuthProvider from './components/AuthProvider.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import RouteError from './components/RouteError.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PostDetailPage from './pages/PostDetailPage.jsx';
import PostListPage from './pages/PostListPage.jsx';
import PostWritePage from './pages/PostWritePage.jsx';
import QuizPage from './pages/QuizPage.jsx';
import SignupPage from './pages/SignupPage.jsx';

// 라우트 목록. 주소는 docs/SCREENS.md 2장의 제안을 따른다.
const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Navigate to="/posts" replace /> },
      { path: '/posts', element: <PostListPage /> },
      {
        path: '/posts/new',
        element: (
          <RequireAuth>
            <PostWritePage />
          </RequireAuth>
        ),
      },
      { path: '/posts/:postId', element: <PostDetailPage /> },
      {
        path: '/posts/:postId/edit',
        element: (
          <RequireAuth>
            <PostWritePage />
          </RequireAuth>
        ),
      },
      { path: '/posts/:postId/quiz', element: <QuizPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
