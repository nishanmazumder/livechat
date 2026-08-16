import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const testimonialImages = Array.from(
  { length: 10 },
  (_, index) => `https://i.pravatar.cc/160?img=${index + 1}`
);

function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const context = gsap.context(() => {
      imageRefs.current.forEach((element, index) => {
        if (!element) {
          return;
        }

        gsap.fromTo(
          element,
          {
            y: index % 2 === 0 ? -10 : 10,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            delay: index * 0.15,
            ease: 'power2.out',
          }
        );

        gsap.to(element, {
          y: index % 2 === 0 ? -10 : 10,
          duration: 3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 1 + index * 0.1,
        });
      });
    }, sectionRef);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className='relative overflow-hidden bg-gradient-to-b from-purple-900 via-[#2e026d] to-[#15162c] py-24 text-white'
    >
      <div className='mb-16 flex flex-wrap justify-center gap-6 px-4'>
        {testimonialImages.map((src, index) => (
          <div
            key={src}
            ref={(element) => {
              imageRefs.current[index] = element;
            }}
            className='h-24 w-24 overflow-hidden rounded-xl border border-white/20 bg-white/10 shadow-lg backdrop-blur-sm md:h-28 md:w-28'
          >
            <img
              src={src}
              alt={`ChayerCup community member ${index + 1}`}
              className='h-full w-full object-cover'
              loading='lazy'
            />
          </div>
        ))}
      </div>

      <div className='px-4 text-center'>
        <p className='mb-2 text-sm uppercase tracking-widest text-gray-300'>
          Testimonials
        </p>
        <h2 className='mb-4 text-3xl font-bold md:text-5xl'>
          Conversations built for connection
        </h2>
        <p className='mx-auto max-w-2xl text-lg text-gray-300'>
          ChayerCup is evolving into a focused real-time communication platform
          with a simple and welcoming experience.
        </p>
      </div>
    </section>
  );
}

export default TestimonialsSection;
