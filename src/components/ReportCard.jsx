import { Link } from 'react-router-dom';
import { FiMapPin, FiVolume2, FiClock } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import SeverityBadge from './SeverityBadge';
import StatusBadge from './StatusBadge';

const ReportCard = ({ report }) => {
  const {
    _id,
    title,
    category,
    location,
    decibelLevel,
    severity,
    status,
    image,
    date,
    createdAt
  } = report;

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
            <SeverityBadge severity={severity} size="sm" />
          </div>
        </div>
      ) : (
        <div className="relative h-40 bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900 dark:to-secondary-900 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2">🔊</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">{category}</p>
          </div>
          <div className="absolute top-2 right-2">
            <SeverityBadge severity={severity} size="sm" />
          </div>
        </div>
      )}

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-1">
          {title}
        </h3>

        <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400 mb-2">
          <FiMapPin className="text-xs" />
          <span className="truncate">{location}</span>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          <span className="text-xs px-2 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded">
            {category}
          </span>
          <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
            <FiVolume2 className="text-xs" />
            <span className="font-medium">{decibelLevel} dB</span>
          </div>
          <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
            <FiClock className="text-xs" />
            <span>{createdAt ? formatDistanceToNow(new Date(createdAt), { addSuffix: true }) : 'Recently'}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <StatusBadge status={status} size="sm" />
          <Link
            to={`/reports/${_id}`}
            className="text-sm text-primary-500 hover:text-primary-600 font-medium"
          >
            See Details →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ReportCard;
