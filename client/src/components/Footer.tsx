const Footer = () : React.ReactNode => {
    return (
      <>
        {/* Footer */}
        <footer className='footer footer-center p-5 bg-base-300 text-base-content'>
          <p>
            &copy; {new Date().getFullYear()} ChayerCup. All rights reserved Nishan dev.
          </p>
        </footer>
      </>
    );
}

export default Footer;
