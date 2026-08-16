import { useState, type FormEventHandler } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../../../shared/lib/error';
import AuthPageShell from '../components/AuthPageShell';
import { useAuth } from '../hooks/useAuth';
import type { LoginCredentials } from '../types/auth.types';

interface LoginLocationState {
  from?: string;
}

function LoginPage() {
  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state as LoginLocationState | null;
  const redirectPath = locationState?.from ?? '/chat';

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      await login(credentials);
      navigate(redirectPath, { replace: true });
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Unable to log in.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthPageShell title='Login to ChayerCup'>
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div>
          <label htmlFor='login-email' className='mb-1 block text-sm text-white'>
            Email
          </label>
          <input
            id='login-email'
            type='email'
            autoComplete='email'
            className='input input-bordered w-full text-white placeholder:text-gray-300'
            placeholder='you@example.com'
            value={credentials.email}
            onChange={(event) =>
              setCredentials((current) => ({
                ...current,
                email: event.target.value,
              }))
            }
            required
          />
        </div>

        <div>
          <label
            htmlFor='login-password'
            className='mb-1 block text-sm text-white'
          >
            Password
          </label>
          <input
            id='login-password'
            type='password'
            autoComplete='current-password'
            className='input input-bordered w-full text-white placeholder:text-gray-300'
            placeholder='Your password'
            value={credentials.password}
            onChange={(event) =>
              setCredentials((current) => ({
                ...current,
                password: event.target.value,
              }))
            }
            required
          />
        </div>

        {errorMessage && (
          <p role='alert' className='text-sm text-error'>
            {errorMessage}
          </p>
        )}

        <button
          className='btn btn-primary w-full'
          type='submit'
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Logging in…' : 'Login'}
        </button>
      </form>

      <div className='mt-4 flex justify-end text-sm text-white/80'>
        <Link className='link link-hover' to='/register'>
          Don&apos;t have an account? Sign up
        </Link>
      </div>
    </AuthPageShell>
  );
}

export default LoginPage;
