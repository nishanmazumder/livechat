import { useState } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/authContext.js';
import LoginPage from './Pages/Login.jsx';
import RegisterPage from './Pages/Register.jsx';
import ChatPage from './Pages/Chat.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './Pages/Home.jsx';
import Header from './components/Header.js';
import Footer from './components/Footer.js';

type NoticeProps = {
  notice: boolean;
  setNotice: (notice: boolean) => void;
};

const App = () => {
  const [notice, setNotice] = useState<NoticeProps['notice']>(false);

  return (
    <AuthProvider>
      <div className='min-h-screen bg-gradient-to-b from-[#2e026d] to-[#15162c] text-white font-sans'>
        {notice && (
          <span color='red'>
            You are not eligible to see this page. Please login.
          </span>
        )}
        <Router>
          <Header />
          <Routes>
            <Route path='/' element={<HomePage />} />
            <Route
              path='/chat'
              element={
                <ProtectedRoute>
                  <ChatPage />
                </ProtectedRoute>
              }
            />
            <Route path='/login' element={<LoginPage />} />
            <Route path='/register' element={<RegisterPage />} />
          </Routes>
        </Router>

        <Footer />
      </div>
    </AuthProvider>
  );
};

export default App;
