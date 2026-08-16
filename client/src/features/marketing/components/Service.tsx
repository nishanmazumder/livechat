import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import serviceImage1 from '../../../assets/chat-app-image (2).png';
import serviceImage2 from '../../../assets/chat-app-image (3).png';

function Service() {
  const sectionRef = useRef<HTMLElement>(null);
  const image1Ref = useRef<HTMLImageElement>(null);
  const image2Ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.to(image1Ref.current, {
        y: -10,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to(image2Ref.current, {
        y: -10,
        duration: 2.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, sectionRef);

    return () => context.revert();
  }, []);

  return (
    <section ref={sectionRef} className='bg-[#1f1235] px-4 py-20 text-white'>
      <div className='container mx-auto flex flex-col items-center gap-10 md:flex-row'>
        <div className='md:w-1/2'>
          <img
            ref={image1Ref}
            src={serviceImage1}
            alt='Instant conversation preview'
            className='w-full rounded-lg shadow-lg'
          />
        </div>
        <div className='space-y-4 md:w-1/2'>
          <h2 className='text-3xl font-bold'>Instant Conversations</h2>
          <p className='text-lg text-gray-300'>
            Find a conversation partner and start an authentic discussion in
            seconds.
          </p>
        </div>
      </div>

      <div className='container mx-auto mt-16 flex flex-col items-center gap-10 md:flex-row-reverse'>
        <div className='md:w-1/2'>
          <img
            ref={image2Ref}
            src={serviceImage2}
            alt='Private conversation preview'
            className='w-full rounded-lg shadow-lg'
          />
        </div>
        <div className='space-y-4 md:w-1/2'>
          <h2 className='text-3xl font-bold'>Warm &amp; Private</h2>
          <p className='text-lg text-gray-300'>
            Build trust in a focused space designed for real-time one-to-one
            conversations.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Service;
