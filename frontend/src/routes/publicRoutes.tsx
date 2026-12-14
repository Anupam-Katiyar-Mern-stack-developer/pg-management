// src/routes/publicRoutes.tsx
import type { RouteObject } from 'react-router-dom';
import { PublicLayout } from '../components/layout';
// import { HomePage } from '../pages/public/HomePage';
// import { SearchPage } from '../pages/public/SearchPage';
import { PGDetailsPage } from '../pages/public/PGDetailsPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
export const publicRoutes: RouteObject[] = [
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      // { index: true, element: <HomePage /> },
      // { path: 'search', element: <SearchPage /> },
      { path: 'pg/:id', element: <PGDetailsPage /> },
      
    ],
  },
  // Auth pages (bina Navbar/Footer ke clean full-screen)
  { path: '/login', element: <LoginPage/> },
  { path: '/register', element: <RegisterPage/> },
  { path: '/forgot-password', element: <ForgotPasswordPage/> },
  
];