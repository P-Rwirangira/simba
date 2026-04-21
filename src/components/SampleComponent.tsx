import { Link } from 'react-router-dom';
import simbaLogo from '../assets/simba_logo.png';

const SampleComponent = () => {
  return (
    <div className='flex flex-col items-center gap-2'>
      <img
        src={simbaLogo}
        alt='Simba Supermarket logo'
        className='w-20 h-20 rounded-full hover:scale-105 transition-all hover:rotate-1 hover:shadow-lg'
      />
      <p className='text-5xl text-slate-50 font-bold '>Welcome to Simba Supermarket — Online Shopping</p>
      <p className='block text-gray-600'>Happy Coding, my fefllow devs! Let's work together to achieve more 💪</p>
      <Link to='/login'>Login</Link>
    </div>
  );
};
export default SampleComponent;
