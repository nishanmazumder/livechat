import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import loginImage from '../../../assets/chat-app-image (3).png';

interface AuthPageShellProps {
  title: string;
  children: ReactNode;
}

function AuthPageShell({ title, children }: AuthPageShellProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.to(imageRef.current, {
        y: -10,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.from(formRef.current, {
        opacity: 0,
        y: 40,
        duration: 1,
        ease: 'power3.out',
        delay: 0.4,
      });
    }, containerRef);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className='flex min-h-screen items-center justify-center bg-gradient-to-b from-[#2e026d] to-[#15162c] px-4 py-24'
    >
      <div className='relative flex w-full max-w-5xl flex-col items-center justify-center md:flex-row'>
        <div
          ref={imageRef}
          className='relative z-10 flex w-full justify-center md:w-1/2'
        >
          <div className='relative w-full max-w-md'>
            <img
              src={loginImage}
              alt='ChayerCup chat illustration'
              className='w-full rounded-lg object-cover drop-shadow-2xl'
            />
          </div>
        </div>

        <div
          ref={formRef}
          className='relative z-20 mt-8 w-full max-w-md rounded-3xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-md md:-ml-20 md:mt-0 md:p-10'
        >
          <h1 className='mb-6 text-center text-3xl font-bold text-white'>
            {title}
          </h1>
          {children}
        </div>
      </div>
    </section>
  );
}

export default AuthPageShell;
