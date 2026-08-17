import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';

function ProtectedRoute() {
  const { status, isAuthenticated } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className='flex min-h-screen items-center justify-center pt-20'>
        <span className='loading loading-spinner loading-lg' aria-label='Loading' />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to='/login'
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
