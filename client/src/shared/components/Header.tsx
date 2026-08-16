import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';

function Header() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const tween = gsap.from(headerRef.current, {
      y: -100,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    });

    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      tween.kill();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header
      ref={headerRef}
      className={`fixed left-0 top-0 z-50 flex w-full items-center justify-between px-6 py-4 transition-all duration-300 ${
        scrolled ? 'bg-white/10 shadow-md backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <Link to='/' className='text-2xl font-bold text-white'>
        ChayerCup
      </Link>

      <nav aria-label='Primary navigation' className='flex items-center gap-3'>
        {isAuthenticated && (
          <Link to='/chat' className='btn btn-ghost btn-sm text-white'>
            Chat
          </Link>
        )}

        {isAuthenticated ? (
          <button
            type='button'
            onClick={() => void handleLogout()}
            className='btn btn-outline btn-sm border-white text-white shadow-lg transition hover:bg-white hover:text-black'
          >
            Logout
          </button>
        ) : (
          <Link
            to='/login'
            className='btn btn-outline btn-sm border-white text-white shadow-lg transition hover:bg-white hover:text-black'
          >
            Login
          </Link>
        )}
      </nav>
    </header>
  );
}

export default Header;
