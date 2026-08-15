import Banner from '../components/Banner';
import Service from '../components/Service';
import TestimonialsSection from '../components/Testimonial';
import CallToAction from '../components/CallToAction';
import type { JSX } from 'react/jsx-dev-runtime';

const HomePage = () : JSX.Element => {
  return (
    <>
      <Banner />
      <Service />
      <TestimonialsSection />
      <CallToAction />
    </>
  );
};

export default HomePage;
