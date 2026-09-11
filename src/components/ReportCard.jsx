import { memo } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { normalizeSeverity, normalizeStatus, formatLabel } from '../utils/format';

const ReportCard = memo(({ report }) => {
  if (!report) {
    return <div className="p-4 text-red-500">Invalid report data</div>;
  }

  // Safe destructuring with defaults
  const {
    _id = '',
    title = 'Untitled Report',
    category = 'Unknown',
    location,
    decibels,
    decibelLevel,
    severity = 'Low',
    status = 'Pending',
    image,
    createdAt
  } = report;

  const severityLabel = normalizeSeverity(severity);
  const statusLabel = normalizeStatus(status);

  // Use decibels if available, otherwise fallback to decibelLevel
  const decibelValue = decibels ?? decibelLevel ?? 0;

  // Safe location display
  const locationDisplay = typeof location === 'string'
    ? location
    : location?.address || 'Unknown location';

  // Simple inline badge rendering
  const renderSeverityBadge = () => {
    const colors = {
      Low: 'bg-green-100 text-green-800',
      Moderate: 'bg-yellow-100 text-yellow-800',
      High: 'bg-orange-100 text-orange-800',
      Critical: 'bg-red-100 text-red-800'
    };
    const colorClass = colors[severityLabel] || colors.Low;
    return (
      <span className={`text-xs px-2 py-1 rounded-full ${colorClass}`}>
        {severityLabel}
      </span>
    );
  };

  const renderStatusBadge = () => {
    const colors = {
      Pending: 'bg-gray-100 text-gray-800',
      'Under Review': 'bg-blue-100 text-blue-800',
      Resolved: 'bg-green-100 text-green-800'
    };
    const colorClass = colors[statusLabel] || colors.Pending;
    return (
      <span className={`text-xs px-2 py-1 rounded-full ${colorClass}`}>
        {statusLabel}
      </span>
    );
  };

  return (
    <div className="card overflow-hidden group hover:shadow-medium transition-all duration-300">
      {image ? (
        <div className="relative h-40 overflow-hidden">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <div className="absolute top-2 right-2 flex space-x-1">
            {renderSeverityBadge()}
          </div>
        </div>
      ) : (
        <div className="relative h-40 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2">🔊</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">{formatLabel(category)}</p>
          </div>
          <div className="absolute top-2 right-2">
            {renderSeverityBadge()}
          </div>
        </div>
      )}

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-1">
          {title}
        </h3>

        <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400 mb-2">
          <span className="text-xs">📍</span>
          <span className="truncate">
            {locationDisplay}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          <span className="text-xs px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded">
            {formatLabel(category)}
          </span>
          <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
            <span className="text-xs">🔊</span>
            <span className="font-medium">{decibelValue} dB</span>
          </div>
          {createdAt && (
            <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
              <span className="text-xs">🕐</span>
              <span>{formatDistanceToNow(new Date(createdAt), { addSuffix: true })}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          {renderStatusBadge()}
          <Link
            to={`/reports/${_id}`}
            className="text-sm text-blue-500 hover:text-blue-600 font-medium"
          >
            See Details →
          </Link>
        </div>
      </div>
    </div>
  );
});

ReportCard.displayName = 'ReportCard';

export default ReportCard;
