import clsx from 'clsx';
import { normalizeStatus } from '../utils/format';

const StatusBadge = ({ status, size = 'md' }) => {
  status = normalizeStatus(status);

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  const statusConfig = {
    Pending: {
      classes: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
      dot: 'bg-gray-500',
    },
    'Under Review': {
      classes: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      dot: 'bg-blue-500',
    },
    Resolved: {
      classes: 'bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200',
      dot: 'bg-success-500',
    },
  };

  const config = statusConfig[status] || statusConfig.Pending;

  return (
    <span
      className={clsx(
        'inline-flex items-center space-x-1.5 rounded-full font-medium',
        sizes[size],
        config.classes
      )}
    >
      <span className={clsx('w-1.5 h-1.5 rounded-full', config.dot)} />
      <span>{status}</span>
    </span>
  );
};

export default StatusBadge;
