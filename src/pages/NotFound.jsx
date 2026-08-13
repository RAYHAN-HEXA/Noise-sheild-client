import { Link } from 'react-router-dom';
import { FiHome, FiSearch } from 'react-icons/fi';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md w-full"
      >
        {/* 404 Animation */}
        <div className="mb-8">
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="inline-block"
          >
            <div className="w-32 h-32 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto">
              <span className="text-6xl font-bold text-primary-500 dark:text-primary-400">404</span>
            </div>
          </motion.div>
        </div>

        {/* Message */}
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-4">
          Noise Zone Not Found
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          The page you're looking for doesn't exist or has been moved to a different location.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center space-x-2 px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            <FiHome />
            <span>Back to Home</span>
          </Link>

          <Link
            to="/reports"
            className="inline-flex items-center justify-center space-x-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <FiSearch />
            <span>Browse Reports</span>
          </Link>
        </div>

        {/* Illustration */}
        <div className="mt-12">
          <div className="text-8xl">🔊</div>
          <p className="text-sm text-gray-500 mt-2">Map the Noise. Protect Your Zone.</p>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
