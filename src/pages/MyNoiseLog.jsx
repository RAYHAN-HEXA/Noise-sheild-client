import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiDownload, FiFilter, FiArrowLeft, FiFileText, FiTrendingUp } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import { getUserActivity } from '../api/measurements';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import SeverityBadge from '../components/SeverityBadge';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const MyNoiseLog = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'reports', 'measurements'

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please login to view your noise log');
      navigate('/login');
      return;
    }
    fetchActivity();
  }, [isAuthenticated, navigate]);

  const fetchActivity = async () => {
    try {
      const response = await getUserActivity();
      if (response.success) {
        // Transform server response to activities array
        const activityData = response.data.activity || response.data;

        // Combine reports and measurements into a single activities array
        const reports = (activityData.recentReports || []).map(r => ({
          _id: r._id,
          activityType: 'Report',
          title: r.title,
          category: r.category,
          location: r.location?.address || r.location || 'Unknown',
          decibelLevel: r.decibels || null,
          severity: r.severity,
          status: r.status,
          createdAt: r.createdAt
        }));

        const measurements = (activityData.recentMeasurements || []).map(m => ({
          _id: m._id,
          activityType: 'Measurement',
          title: m.reportId?.title || 'Measurement',
          category: m.reportId?.category || 'N/A',
          location: 'N/A',
          decibelLevel: m.decibels,
          severity: m.riskLevel || 'N/A',
          status: 'Completed',
          createdAt: m.measuredAt
        }));

        // Combine and sort by date
        const allActivities = [...reports, ...measurements].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        setActivities(allActivities);
      }
    } catch (error) {
      console.error('Failed to fetch activity:', error);
      toast.error('Failed to load your noise log');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF();

      // Header
      doc.setFillColor(0, 88, 230);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.text('ZoneShield Personal Noise Log', 14, 20);
      doc.setFontSize(12);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

      // User info
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.text(`User: ${user?.displayName || 'N/A'}`, 14, 50);
      doc.text(`Email: ${user?.email || 'N/A'}`, 14, 58);
      doc.text(`Total Activities: ${activities.length}`, 14, 66);

      // Activity table
      const tableData = activities.map((activity, index) => [
        index + 1,
        activity.activityType,
        activity.title,
        activity.category,
        activity.location,
        activity.decibelLevel ? `${activity.decibelLevel} dB` : 'N/A',
        activity.severity || 'N/A',
        new Date(activity.createdAt).toLocaleDateString()
      ]);

      doc.autoTable({
        startY: 75,
        head: [['#', 'Type', 'Title', 'Category', 'Location', 'Decibel', 'Severity', 'Date']],
        body: tableData,
        theme: 'striped',
        headStyles: {
          fillColor: [0, 88, 230],
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [240, 248, 255]
        }
      });

      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(10);
      doc.setTextColor(128, 128, 128);
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.text(
          `ZoneShield - Map the Noise. Protect Your Zone. | Page ${i} of ${pageCount}`,
          14,
          doc.internal.pageSize.height - 10
        );
      }

      doc.save(`ZoneShield-Noise-Log-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('Noise log PDF downloaded successfully');
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF');
    }
  };

  const filteredActivities = (Array.isArray(activities) ? activities : []).filter(activity => {
    if (filter === 'all') return true;
    return activity.activityType?.toLowerCase() === filter;
  });

  // Stats
  const safeActivities = Array.isArray(activities) ? activities : [];
  const stats = {
    total: safeActivities.length,
    reports: safeActivities.filter(a => a.activityType === 'Report').length,
    measurements: safeActivities.filter(a => a.activityType === 'Measurement').length,
    avgDecibel: safeActivities.length > 0
      ? Math.round(safeActivities.filter(a => a.decibelLevel).reduce((sum, a) => sum + (a.decibelLevel || 0), 0) / safeActivities.filter(a => a.decibelLevel).length)
      : 0
  };

  if (loading) {
    return <LoadingSpinner text="Loading your noise log..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <FiArrowLeft className="text-gray-600 dark:text-gray-400" />
            </button>
            <div>
              <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">
                My Noise Log
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Your complete noise reporting and measurement history
              </p>
            </div>
          </div>

          {activities.length > 0 && (
            <button
              onClick={handleDownloadPDF}
              className="flex items-center space-x-2 px-4 py-2 bg-secondary-500 text-white rounded-lg hover:bg-secondary-600 transition-colors"
            >
              <FiDownload />
              <span>Download Log</span>
            </button>
          )}
        </div>

        {/* Stats Cards */}
        {activities.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Activities</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
                </div>
                <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                  <FiFileText className="text-primary-500" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Reports</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.reports}</p>
                </div>
                <div className="w-10 h-10 bg-secondary-100 dark:bg-secondary-900/30 rounded-lg flex items-center justify-center">
                  <FiFileText className="text-secondary-500" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Measurements</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.measurements}</p>
                </div>
                <div className="w-10 h-10 bg-accent-100 dark:bg-accent-900/30 rounded-lg flex items-center justify-center">
                  <FiTrendingUp className="text-accent-500" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Avg Decibel</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.avgDecibel} dB</p>
                </div>
                <div className="w-10 h-10 bg-warning-100 dark:bg-warning-900/30 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">🔊</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filter */}
        {activities.length > 0 && (
          <div className="mb-6 flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <FiFilter className="text-gray-500" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Filter by:</span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                  filter === 'all'
                    ? 'bg-primary-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('reports')}
                className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                  filter === 'reports'
                    ? 'bg-primary-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                Reports
              </button>
              <button
                onClick={() => setFilter('measurements')}
                className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                  filter === 'measurements'
                    ? 'bg-primary-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                Measurements
              </button>
            </div>
          </div>
        )}

        {/* Activity List */}
        {filteredActivities.length > 0 ? (
          <div className="space-y-4">
            {filteredActivities.map((activity) => (
              <div
                key={activity._id}
                className="bg-white dark:bg-gray-800 rounded-xl p-4 md:p-6 shadow-soft hover:shadow-medium transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  {/* Activity Type Badge */}
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      activity.activityType === 'Report'
                        ? 'bg-primary-100 dark:bg-primary-900/30'
                        : 'bg-secondary-100 dark:bg-secondary-900/30'
                    }`}>
                      {activity.activityType === 'Report' ? (
                        <FiFileText className="text-primary-500" />
                      ) : (
                        <FiTrendingUp className="text-secondary-500" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          activity.activityType === 'Report'
                            ? 'bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-400'
                            : 'bg-secondary-100 text-secondary-600 dark:bg-secondary-900 dark:text-secondary-400'
                        }`}>
                          {activity.activityType}
                        </span>
                        {activity.severity && <SeverityBadge severity={activity.severity} size="sm" />}
                      </div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{activity.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {activity.category} • {activity.location}
                      </p>
                    </div>
                  </div>

                  {/* Decibel and Date */}
                  <div className="flex items-center space-x-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {activity.decibelLevel ? `${activity.decibelLevel} dB` : 'N/A'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FiFileText}
            title={activities.length === 0 ? 'No Activity Yet' : 'No Activities Found'}
            description={
              filter !== 'all'
                ? `No ${filter} found in your noise log.`
                : 'You haven\'t submitted any reports or measurements yet. Start tracking noise pollution in your area!'
            }
            actionText="Create Your First Report"
            actionPath="/add-report"
          />
        )}
      </div>
    </div>
  );
};

export default MyNoiseLog;
