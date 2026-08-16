import { Link } from 'react-router-dom';

function CallToAction() {
  return (
    <section className='bg-gradient-to-r from-purple-700 to-indigo-800 py-20 text-center'>
      <div className='container mx-auto px-4'>
        <h2 className='mb-4 text-4xl font-bold'>Pour Your First Cup</h2>
        <p className='mx-auto mb-6 max-w-xl text-lg'>
          Ready to join the conversation? Create an account and open your first
          chat.
        </p>
        <Link to='/register' className='btn btn-warning btn-lg shadow-md'>
          Start Chatting
        </Link>
      </div>
    </section>
  );
}

export default CallToAction;
