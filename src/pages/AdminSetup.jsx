import { useState } from 'react';
import { FiShield, FiLoader } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import { getApiErrorMessage } from '../utils/format';

const AdminSetup = () => {
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);

  const makeMeAdmin = async () => {
    if (!isAuthenticated || !user) {
      toast.error('Please login first');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post('/users/promote-admin', { email: user.email });

      if (response.data.success) {
        toast.success('You are now an admin! Please refresh the page.');
        setTimeout(() => window.location.reload(), 2000);
      } else {
        toast.error(response.data.error || 'Failed to promote to admin');
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to promote to admin'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiShield className="text-primary-500 text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Admin Setup</h1>
          <p className="text-gray-600 dark:text-gray-400">
            {isAuthenticated ? `Logged in as: ${user.email}` : 'Please login first'}
          </p>
        </div>

        {isAuthenticated ? (
          <div className="space-y-4">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <p className="text-sm text-yellow-800 dark:text-yellow-300">
                <strong>Note:</strong> This will promote your account to admin role.
              </p>
            </div>

            <button
              onClick={makeMeAdmin}
              disabled={loading}
              className="w-full py-3 px-4 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <FiLoader className="animate-spin" />
                  <span>Promoting to Admin...</span>
                </>
              ) : (
                <>
                  <FiShield />
                  <span>Make Me Admin</span>
                </>
              )}
            </button>

            <div className="text-center">
              <a href="/" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-500">
                ← Back to Home
              </a>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              You need to be logged in to become an admin.
            </p>
            <a
              href="/login"
              className="inline-block py-2 px-4 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
            >
              Go to Login
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSetup;
