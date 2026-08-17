import { Route, Routes } from 'react-router-dom';
import LoginPage from '../../features/auth/pages/LoginPage';
import RegisterPage from '../../features/auth/pages/RegisterPage';
import ChatPage from '../../features/chat/pages/ChatPage';
import HomePage from '../../features/marketing/pages/HomePage';
import ProtectedRoute from '../../shared/components/ProtectedRoute';
import SiteLayout from '../layouts/SiteLayout';

function AppRouter() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path='login' element={<LoginPage />} />
        <Route path='register' element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path='chat' element={<ChatPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRouter;
