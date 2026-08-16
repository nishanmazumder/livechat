import { useState, type FormEventHandler } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../../../shared/lib/error';
import AuthPageShell from '../components/AuthPageShell';
import { useAuth } from '../hooks/useAuth';
import type { RegisterInput } from '../types/auth.types';

function RegisterPage() {
  const [form, setForm] = useState<RegisterInput>({
    username: '',
    email: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      await register(form);
      navigate('/chat', { replace: true });
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Unable to create your account.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthPageShell title='Register for ChayerCup'>
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div>
          <label
            htmlFor='register-username'
            className='mb-1 block text-sm text-white'
          >
            Username
          </label>
          <input
            id='register-username'
            type='text'
            autoComplete='username'
            className='input input-bordered w-full text-white placeholder:text-gray-300'
            value={form.username}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                username: event.target.value,
              }))
            }
            placeholder='Choose a username'
            required
          />
        </div>

        <div>
          <label
            htmlFor='register-email'
            className='mb-1 block text-sm text-white'
          >
            Email
          </label>
          <input
            id='register-email'
            type='email'
            autoComplete='email'
            className='input input-bordered w-full text-white placeholder:text-gray-300'
            placeholder='you@example.com'
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                email: event.target.value,
              }))
            }
            required
          />
        </div>

        <div>
          <label
            htmlFor='register-password'
            className='mb-1 block text-sm text-white'
          >
            Password
          </label>
          <input
            id='register-password'
            type='password'
            autoComplete='new-password'
            minLength={8}
            className='input input-bordered w-full text-white placeholder:text-gray-300'
            placeholder='At least 8 characters'
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({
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
          {isSubmitting ? 'Creating account…' : 'Register'}
        </button>
      </form>

      <div className='mt-4 flex justify-center text-sm text-white/80'>
        <Link className='link link-hover' to='/login'>
          Already registered? Login
        </Link>
      </div>
    </AuthPageShell>
  );
}

export default RegisterPage;
