import { Outlet } from 'react-router-dom';
import Footer from '../../shared/components/Footer';
import Header from '../../shared/components/Header';

function SiteLayout() {
  return (
    <div className='min-h-screen bg-gradient-to-b from-[#2e026d] to-[#15162c] font-sans text-white'>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default SiteLayout;
