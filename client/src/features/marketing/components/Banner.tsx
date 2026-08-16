import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Link } from 'react-router-dom';
import bannerImage from '../../../assets/chat-app-image (1).png';

function Banner() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        imageRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.8, ease: 'power3.out' }
      );

      gsap.from(textRef.current, {
        y: 40,
        opacity: 0,
        duration: 1.2,
        delay: 0.4,
        ease: 'power3.out',
      });
    }, sectionRef);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className='relative flex min-h-screen w-full flex-col items-center justify-between bg-gradient-to-b from-[#2e026d] to-[#15162c] px-6 py-24 text-white md:flex-row'
    >
      <div ref={textRef} className='z-10 space-y-6 md:w-1/2'>
        <h1 className='text-5xl font-extrabold leading-tight drop-shadow-lg md:text-6xl'>
          Sip, Chat, Connect <br /> Over ChayerCup
        </h1>
        <p className='text-lg drop-shadow-md md:text-xl'>
          Step into a cozy virtual tea house where people meet, chat, and make
          meaningful connections.
        </p>
        <div className='flex flex-wrap gap-4'>
          <Link to='/register' className='btn btn-primary btn-wide'>
            Create Account
          </Link>
          <Link to='/login' className='btn btn-accent btn-wide'>
            Start Chatting
          </Link>
        </div>
      </div>

      <div className='relative z-10 mt-12 md:mt-0 md:w-1/2'>
        <img
          ref={imageRef}
          src={bannerImage}
          alt='ChayerCup chat application preview'
          className='mx-auto w-full max-w-md drop-shadow-xl'
        />
      </div>
    </section>
  );
}

export default Banner;
