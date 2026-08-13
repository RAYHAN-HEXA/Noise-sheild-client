import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiMapPin, FiVolume2, FiClock, FiCalendar, FiUser, FiEdit, FiTrash2, FiPlus, FiArrowLeft, FiImage, FiTrendingUp, FiActivity } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getReportById, deleteReport } from '../api/reports';
import { getReportMeasurements, getMeasurementStats, createMeasurement } from '../api/measurements';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import SeverityBadge from '../components/SeverityBadge';
import StatusBadge from '../components/StatusBadge';
import ReportUpdateModal from '../components/ReportUpdateModal';
import MeasurementModal from '../components/MeasurementModal';
import ConfirmModal from '../components/ConfirmModal';

const ReportDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [measurements, setMeasurements] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showMeasurementModal, setShowMeasurementModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [reportRes, measurementsRes, statsRes] = await Promise.all([
        getReportById(id),
        getReportMeasurements(id),
        getMeasurementStats(id)
      ]);

      if (reportRes.success) {
        setReport(reportRes.data);
        setIsOwner(user?.email === reportRes.data.reporterEmail);
      }

      if (measurementsRes.success) {
        setMeasurements(measurementsRes.data);
      }

      if (statsRes.success) {
        setStats(statsRes.data);
      }
    } catch (error) {
      console.error('Failed to fetch report details:', error);
      toast.error('Failed to load report details');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await deleteReport(id);
      if (response.success) {
        toast.success('Report deleted successfully');
        navigate('/my-reports');
      } else {
        toast.error(response.message || 'Failed to delete report');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete report');
    }
  };

  const handleMeasurementAdded = (newMeasurement) => {
    setMeasurements(prev => [newMeasurement, ...prev]);
    // Refresh stats
    getMeasurementStats(id).then(res => {
      if (res.success) setStats(res.data);
    });
  };

  const getDecibelColor = (level) => {
    if (level < 55) return 'text-success-500';
    if (level < 71) return 'text-yellow-500';
    if (level < 86) return 'text-warning-500';
    return 'text-critical-500';
  };

  const getDecibelRisk = (level) => {
    if (level < 55) return { level: 'Low', color: 'success' };
    if (level < 71) return { level: 'Moderate', color: 'yellow' };
    if (level < 86) return { level: 'High', color: 'warning' };
    return { level: 'Critical', color: 'critical' };
  };

  if (loading) {
    return <LoadingSpinner text="Loading report details..." />;
  }

  if (!report) {
    return (
      <EmptyState
        icon={FiFileText}
        title="Report Not Found"
        description="The noise report you're looking for doesn't exist or has been removed."
        actionText="Back to Reports"
        actionPath="/reports"
      />
    );
  }

  const risk = getDecibelRisk(report.decibelLevel);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
        >
          <FiArrowLeft />
          <span>Back</span>
        </button>

        {/* Main Report Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-soft overflow-hidden mb-6"
        >
          {/* Image */}
          {report.image ? (
            <div className="relative h-64 md:h-80">
              <img
                src={report.image}
                alt={report.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 flex space-x-2">
                <SeverityBadge severity={report.severity} />
                <StatusBadge status={report.status} />
              </div>
            </div>
          ) : (
            <div className="relative h-64 md:h-80 bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900 dark:to-secondary-900 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">🔊</div>
                <p className="text-xl text-gray-600 dark:text-gray-400">{report.category}</p>
              </div>
              <div className="absolute top-4 right-4 flex space-x-2">
                <SeverityBadge severity={report.severity} />
                <StatusBadge status={report.status} />
              </div>
            </div>
          )}

          {/* Content */}
          <div className="p-6 md:p-8">
            {/* Title and Actions */}
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  {report.title}
                </h1>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-1">
                    <FiUser className="text-xs" />
                    <span>{report.reporterName}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <FiCalendar className="text-xs" />
                    <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {isOwner && (
                <div className="flex space-x-2">
                  <button
                    onClick={() => setShowUpdateModal(true)}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                    title="Edit report"
                  >
                    <FiEdit />
                  </button>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-critical-500 hover:bg-critical-50 dark:hover:bg-critical-900/20 rounded-lg transition-colors"
                    title="Delete report"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              )}
            </div>

            {/* Decibel Level Display */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Noise Level</p>
                  <div className="flex items-baseline space-x-2">
                    <span className={`text-5xl font-bold ${getDecibelColor(report.decibelLevel)}`}>
                      {report.decibelLevel}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">dB</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Risk Level</p>
                  <SeverityBadge severity={risk.level} size="lg" />
                </div>
              </div>

              {/* Decibel Progress Bar */}
              <div className="relative h-3 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                <div
                  className={`absolute top-0 left-0 h-full ${
                    risk.color === 'success' ? 'bg-success-500' :
                    risk.color === 'yellow' ? 'bg-yellow-500' :
                    risk.color === 'warning' ? 'bg-warning-500' :
                    'bg-critical-500'
                  }`}
                  style={{ width: `${Math.min((report.decibelLevel / 120) * 100, 100)}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                <span>Quiet</span>
                <span>Moderate</span>
                <span>Loud</span>
                <span>Very Loud</span>
                <span>Dangerous</span>
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FiMapPin className="text-primary-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Location</p>
                  <p className="font-medium text-gray-900 dark:text-white">{report.location}</p>
                  {report.address && (
                    <p className="text-sm text-gray-500 dark:text-gray-500">{report.address}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-secondary-100 dark:bg-secondary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FiVolume2 className="text-secondary-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Category</p>
                  <p className="font-medium text-gray-900 dark:text-white">{report.category}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-accent-100 dark:bg-accent-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FiClock className="text-accent-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Time Period</p>
                  <p className="font-medium text-gray-900 dark:text-white">{report.timePeriod}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FiActivity className="text-purple-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Zone Type</p>
                  <p className="font-medium text-gray-900 dark:text-white">{report.zoneType}</p>
                </div>
              </div>

              {report.noiseDuration && (
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiTrendingUp className="text-orange-500" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Duration</p>
                    <p className="font-medium text-gray-900 dark:text-white">{report.noiseDuration}</p>
                  </div>
                </div>
              )}

              {report.latitude && report.longitude && (
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiMapPin className="text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Coordinates</p>
                    <p className="font-medium text-gray-900 dark:text-white text-sm">
                      {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            {report.description && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
                <p className="text-gray-600 dark:text-gray-400">{report.description}</p>
              </div>
            )}

            {/* Add Measurement Button */}
            <div className="flex justify-end mb-6">
              <button
                onClick={() => setShowMeasurementModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-secondary-500 text-white rounded-lg hover:bg-secondary-600 transition-colors"
              >
                <FiPlus />
                <span>Add Measurement</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Measurements Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-soft p-6 mb-6"
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Community Measurements</h2>

          {/* Statistics */}
          {stats && stats.count > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-primary-500">{stats.count}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Measurements</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-secondary-500">{Math.round(stats.averageDecibel)}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Average dB</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-success-500">{stats.highestDecibel}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Highest dB</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-warning-500">{stats.riskLevel}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Risk Level</p>
              </div>
            </div>
          )}

          {/* Measurements List */}
          {measurements.length > 0 ? (
            <div className="space-y-4">
              {measurements.map((measurement) => (
                <div
                  key={measurement._id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    {measurement.measurerImage ? (
                      <img
                        src={measurement.measurerImage}
                        alt={measurement.measurerName}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium">
                          {measurement.measurerName?.charAt(0).toUpperCase() || 'U'}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{measurement.measurerName}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {measurement.measurementTime || new Date(measurement.date).toLocaleString()}
                      </p>
                      {measurement.measurementNote && (
                        <p className="text-sm text-gray-500 mt-1">{measurement.measurementNote}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${getDecibelColor(measurement.decibelLevel)}`}>
                      {measurement.decibelLevel} dB
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={FiTrendingUp}
              title="No Measurements Yet"
              description="Be the first to add a measurement to this report!"
              actionText="Add Measurement"
              onAction={() => setShowMeasurementModal(true)}
            />
          )}
        </motion.div>

        {/* Map Location */}
        {report.latitude && report.longitude && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-soft overflow-hidden"
          >
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Report Location</h2>
            </div>
            <div className="h-64 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
              <p className="text-gray-500 dark:text-gray-400">
                Map view available in Noise Map page
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Modals */}
      {showUpdateModal && (
        <ReportUpdateModal
          report={report}
          onClose={() => setShowUpdateModal(false)}
          onSuccess={(updatedReport) => {
            setReport(updatedReport);
            setShowUpdateModal(false);
            toast.success('Report updated successfully');
          }}
        />
      )}

      {showMeasurementModal && (
        <MeasurementModal
          report={report}
          onClose={() => setShowMeasurementModal(false)}
          onSuccess={handleMeasurementAdded}
        />
      )}

      {showDeleteModal && (
        <ConfirmModal
          title="Delete Report"
          message="Are you sure you want to delete this noise report? This action cannot be undone and all associated measurements will also be deleted."
          confirmText="Delete"
          cancelText="Cancel"
          onConfirm={handleDelete}
          onClose={() => setShowDeleteModal(false)}
          variant="critical"
        />
      )}
    </div>
  );
};

export default ReportDetails;
