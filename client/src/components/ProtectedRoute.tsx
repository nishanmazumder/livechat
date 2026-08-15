import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import {useAuth} from '../context/authContext';

type ProtectedRouteProps = {
  children: ReactNode;
};

export default function ProtectedRoute({ children } : ProtectedRouteProps) : ReactNode {
  const { user } = useAuth();
  return user?.id ? children : <Navigate to='/login' />;
}
