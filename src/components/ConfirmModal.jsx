import { FiX, FiAlertCircle, FiCheck } from 'react-icons/fi';

const ConfirmModal = ({
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onClose,
  variant = 'primary', // 'primary', 'critical', 'warning'
  loading = false
}) => {
  const variantStyles = {
    primary: 'bg-primary-500 hover:bg-primary-600 text-white',
    critical: 'bg-critical-500 hover:bg-critical-600 text-white',
    warning: 'bg-warning-500 hover:bg-warning-600 text-white'
  };

  const iconStyles = {
    primary: 'text-primary-500 bg-primary-100 dark:bg-primary-900/30',
    critical: 'text-critical-500 bg-critical-100 dark:bg-critical-900/30',
    warning: 'text-warning-500 bg-warning-100 dark:bg-warning-900/30'
  };

  const Icon = variant === 'critical' ? FiAlertCircle : FiCheck;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-large max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${iconStyles[variant]}`}>
              <Icon className="text-xl" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            disabled={loading}
          >
            <FiX className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-600 dark:text-gray-400">{message}</p>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-6 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 ${variantStyles[variant]}`}
          >
            {loading && (
              <div className="spinner"></div>
            )}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
