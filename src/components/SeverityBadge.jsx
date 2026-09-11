import clsx from 'clsx';
import { normalizeSeverity } from '../utils/format';

const SeverityBadge = ({ severity, size = 'md' }) => {
  severity = normalizeSeverity(severity);

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  const severityConfig = {
    Low: {
      classes: 'bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200',
      icon: '🟢',
    },
    Moderate: {
      classes: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      icon: '🟡',
    },
    High: {
      classes: 'bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200',
      icon: '🟠',
    },
    Critical: {
      classes: 'bg-critical-100 text-critical-800 dark:bg-critical-900 dark:text-critical-200',
      icon: '🔴',
    },
  };

  const config = severityConfig[severity] || severityConfig.Low;

  return (
    <span
      className={clsx(
        'inline-flex items-center space-x-1.5 rounded-full font-medium',
        sizes[size],
        config.classes
      )}
    >
      <span>{config.icon}</span>
      <span>{severity}</span>
    </span>
  );
};

export default SeverityBadge;
