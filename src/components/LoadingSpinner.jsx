import { FiLoader } from 'react-icons/fi';

const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizes = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <FiLoader className={`animate-spin ${sizes[size]} text-primary-500 mb-4`} />
      <p className="text-gray-600 dark:text-gray-400">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
