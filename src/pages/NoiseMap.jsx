import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon, LatLngBounds } from 'leaflet';
import { FiMapPin, FiFilter, FiX, FiArrowRight, FiLoader } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { getMapData } from '../api/reports';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import SeverityBadge from '../components/SeverityBadge';
import StatusBadge from '../components/StatusBadge';
import { normalizeSeverity, formatLabel, getApiErrorMessage } from '../utils/format';

// Fix for default marker icons in react-leaflet
const createIcon = (severity) => {
  const colors = {
    Low: '#22c55e',
    Moderate: '#eab308',
    High: '#f97316',
    Critical: '#ef4444'
  };

  const color = colors[normalizeSeverity(severity)] || colors.Low;

  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
        <circle cx="12" cy="9" r="2.5" fill="white"/>
      </svg>
    `)}`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
    className: 'custom-marker'
  });
};

// Map controls component
const MapControls = ({ onFilterChange, activeFilters, availableFilters }) => {
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="absolute top-4 right-4 z-[1000] bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
      <button
        onClick={() => setShowFilters(!showFilters)}
        className="flex items-center space-x-2 w-full"
      >
        <FiFilter />
        <span>Filters</span>
      </button>

      {showFilters && (
        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Severity
            </label>
            <select
              value={activeFilters.severity || ''}
              onChange={(e) => onFilterChange('severity', e.target.value)}
              className="w-full text-sm px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
            >
              <option value="">All</option>
              {availableFilters.severity.map(sev => (
                <option key={sev.value} value={sev.value}>{sev.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Category
            </label>
            <select
              value={activeFilters.category || ''}
              onChange={(e) => onFilterChange('category', e.target.value)}
              className="w-full text-sm px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
            >
              <option value="">All</option>
              {availableFilters.category.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <select
              value={activeFilters.status || ''}
              onChange={(e) => onFilterChange('status', e.target.value)}
              className="w-full text-sm px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
            >
              <option value="">All</option>
              {availableFilters.status.map(st => (
                <option key={st.value} value={st.value}>{st.label}</option>
              ))}
            </select>
          </div>

          {Object.values(activeFilters).some(v => v) && (
            <button
              onClick={() => {
                onFilterChange('severity', '');
                onFilterChange('category', '');
                onFilterChange('status', '');
              }}
              className="text-xs text-critical-500 hover:text-critical-600 flex items-center space-x-1"
            >
              <FiX />
              <span>Clear all</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// Map bounds updater
const MapBoundsUpdater = ({ bounds }) => {
  const map = useMap();

  useEffect(() => {
    if (bounds && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [bounds, map]);

  return null;
};

const NoiseMap = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    severity: '',
    category: '',
    status: ''
  });

  const availableFilters = useMemo(() => ({
    severity: [
      { value: 'low', label: 'Low' },
      { value: 'medium', label: 'Moderate' },
      { value: 'high', label: 'High' },
      { value: 'critical', label: 'Critical' }
    ],
    category: [
      { value: 'traffic', label: 'Traffic' },
      { value: 'construction', label: 'Construction' },
      { value: 'industrial', label: 'Industrial' },
      { value: 'commercial', label: 'Commercial' },
      { value: 'residential', label: 'Residential' },
      { value: 'entertainment', label: 'Public Event / Loudspeaker' },
      { value: 'other', label: 'Other' }
    ],
    status: [
      { value: 'pending', label: 'Pending' },
      { value: 'investigated', label: 'Under Review' },
      { value: 'resolved', label: 'Resolved' }
    ]
  }), []);

  useEffect(() => {
    fetchMapData();
  }, [filters]);

  const fetchMapData = async () => {
    try {
      setLoading(true);
      const params = {};
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params[key] = value;
      });

      const response = await getMapData(params);
      if (response.success) {
        setReports(response.data.reports || []);
      }
    } catch (error) {
      console.error('Failed to fetch map data:', error);
      toast.error(getApiErrorMessage(error, 'Failed to load map data'));
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleReportClick = (report) => {
    if (isAuthenticated) {
      navigate(`/reports/${report._id}`);
    } else {
      // Store intended destination and redirect to login
      navigate('/login');
    }
  };

  // Calculate bounds for initial view
  const bounds = useMemo(() => {
    if (reports.length === 0) return null;

    const latLngs = reports
      .map(r => {
        const lat = typeof r.location === 'object' ? r.location?.coordinates?.lat : r.latitude;
        const lng = typeof r.location === 'object' ? r.location?.coordinates?.lng : r.longitude;
        return lat && lng ? [lat, lng] : null;
      })
      .filter(Boolean);

    if (latLngs.length === 0) return null;

    return new LatLngBounds(latLngs);
  }, [reports]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <LoadingSpinner text="Loading noise map..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">
                Noise Map
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Interactive map of noise pollution reports
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {reports.length} {reports.length === 1 ? 'report' : 'reports'} displayed
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative h-[calc(100vh-140px)]">
        {reports.length > 0 ? (
          <>
            <MapContainer
              center={[23.8223, 90.3654]} // Default center (can be adjusted)
              zoom={12}
              className="h-full w-full"
              style={{ height: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapBoundsUpdater bounds={bounds} />

              {reports
                .filter(report => {
                  const lat = typeof report.location === 'object' ? report.location?.coordinates?.lat : report.latitude;
                  const lng = typeof report.location === 'object' ? report.location?.coordinates?.lng : report.longitude;
                  return lat && lng && !isNaN(lat) && !isNaN(lng);
                })
                .map((report) => {
                  const lat = typeof report.location === 'object' ? report.location?.coordinates?.lat : report.latitude;
                  const lng = typeof report.location === 'object' ? report.location?.coordinates?.lng : report.longitude;
                  return (
                    <Marker
                      key={report._id}
                      position={[lat, lng]}
                      icon={createIcon(report.severity)}
                    >
                  <Popup
                    className="custom-popup"
                    maxWidth={300}
                  >
                    <div className="p-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                        {report.title}
                      </h3>
                      <div className="space-y-1 text-sm">
                        <p className="text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Location:</span> {typeof report.location === 'string' ? report.location : report.location?.address || 'Unknown'}
                        </p>
                        <p className="text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Category:</span> {formatLabel(report.category)}
                        </p>
                        <p className="text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Decibel:</span>{' '}
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {report.decibels ?? report.decibelLevel ?? '—'} dB
                          </span>
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          <SeverityBadge severity={report.severity} size="sm" />
                          <StatusBadge status={report.status} size="sm" />
                        </div>
                      </div>
                      <button
                        onClick={() => handleReportClick(report)}
                        className="mt-3 w-full py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors flex items-center justify-center space-x-2 text-sm"
                      >
                        <span>View Details</span>
                        <FiArrowRight className="text-xs" />
                      </button>
                    </div>
                  </Popup>
                </Marker>
                  );
                })}
            </MapContainer>

            <MapControls
              onFilterChange={handleFilterChange}
              activeFilters={filters}
              availableFilters={availableFilters}
            />

            {/* Legend */}
            <div className="absolute bottom-4 left-4 z-[1000] bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3">
              <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Severity Legend</p>
              <div className="space-y-1">
                {[
                  { severity: 'Low', color: 'bg-success-500' },
                  { severity: 'Moderate', color: 'bg-yellow-500' },
                  { severity: 'High', color: 'bg-warning-500' },
                  { severity: 'Critical', color: 'bg-critical-500' }
                ].map(({ severity, color }) => (
                  <div key={severity} className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${color}`} />
                    <span className="text-xs text-gray-600 dark:text-gray-400">{severity}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
            <EmptyState
              icon={FiMapPin}
              title="No Map Data Available"
              description={
                Object.values(filters).some(v => v)
                  ? 'No reports match your current filters. Try adjusting the filters.'
                  : 'No noise reports with location data are available yet.'
              }
              actionText={isAuthenticated ? 'Add a Report' : 'Login to Add Reports'}
              actionPath={isAuthenticated ? '/add-report' : '/login'}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default NoiseMap;
