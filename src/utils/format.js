// Shared formatting helpers - keep frontend labels in sync with server enums
// (server enums are lowercase: 'low', 'pending', 'traffic', ...)

// Canonical severity labels used by badges
const SEVERITY_LABELS = {
  low: 'Low',
  moderate: 'Moderate',
  medium: 'Moderate',
  high: 'High',
  critical: 'Critical',
  safe: 'Low', // measurement risk level fallback
};

export const normalizeSeverity = (severity) => {
  if (!severity) return 'Low';
  const label = SEVERITY_LABELS[String(severity).toLowerCase()];
  return label || 'Low';
};

// Canonical status labels used by badges
const STATUS_LABELS = {
  pending: 'Pending',
  investigated: 'Under Review',
  'under review': 'Under Review',
  resolved: 'Resolved',
};

export const normalizeStatus = (status) => {
  if (!status) return 'Pending';
  const label = STATUS_LABELS[String(status).toLowerCase()];
  return label || 'Pending';
};

// 'traffic' -> 'Traffic', 'mixed' -> 'Mixed'
export const formatLabel = (value) => {
  if (!value) return 'Unknown';
  return String(value)
    .split(/[\s_-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

// Server error responses use { success: false, error: '...' }
export const getApiErrorMessage = (error, fallback = 'Something went wrong') => {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
};
