import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiEdit, FiTrash2, FiSearch, FiEye, FiDownload, FiArrowLeft, FiFileText } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import { getMyReports, deleteReport } from '../api/reports';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import SeverityBadge from '../components/SeverityBadge';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import ReportUpdateModal from '../components/ReportUpdateModal';
import { getApiErrorMessage, formatLabel } from '../utils/format';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const MyReports = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please login to view your reports');
      navigate('/login');
      return;
    }
    fetchReports();
  }, [isAuthenticated, navigate]);

  const fetchReports = async () => {
    try {
      const response = await getMyReports();
      if (response.success) {
        setReports(response.data.reports || []);
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
      toast.error('Failed to load your reports');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await deleteReport(selectedReport._id);
      if (response.success) {
        toast.success('Report deleted successfully');
        setReports(reports.filter(r => r._id !== selectedReport._id));
        setShowDeleteModal(false);
        setSelectedReport(null);
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error(getApiErrorMessage(error, 'Failed to delete report'));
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
      doc.text('ZoneShield Noise Report History', 14, 20);
      doc.setFontSize(12);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

      // User info
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.text(`Reporter: ${user?.name || 'N/A'}`, 14, 50);
      doc.text(`Email: ${user?.email || 'N/A'}`, 14, 58);
      doc.text(`Total Reports: ${reports.length}`, 14, 66);

      // Reports table
      const tableData = reports.map((report, index) => [
        index + 1,
        report.title,
        report.category,
        typeof report.location === "string" ? report.location : report.location?.address || "Unknown",
        `${(report.decibels || report.decibelLevel)} dB`,
        report.severity,
        report.status,
        new Date(report.createdAt).toLocaleDateString()
      ]);

      doc.autoTable({
        startY: 75,
        head: [['#', 'Title', 'Category', 'Location', 'Decibel', 'Severity', 'Status', 'Date']],
        body: tableData,
        theme: 'striped',
        headStyles: {
          fillColor: [0, 88, 230],
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [240, 248, 255]
        },
        columnStyles: {
          0: { cellWidth: 10 },
          1: { cellWidth: 35 },
          2: { cellWidth: 30 },
          3: { cellWidth: 30 },
          4: { cellWidth: 20 },
          5: { cellWidth: 20 },
          6: { cellWidth: 25 },
          7: { cellWidth: 25 }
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

      doc.save(`ZoneShield-My-Reports-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF downloaded successfully');
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF');
    }
  };

  const filteredReports = reports.filter(report => {
    const search = searchTerm.toLowerCase();
    const locationText = (
      typeof report.location === 'string'
        ? report.location
        : report.location?.address || ''
    ).toLowerCase();
    return (
      report.title.toLowerCase().includes(search) ||
      locationText.includes(search) ||
      (report.category || '').toLowerCase().includes(search)
    );
  });

  if (loading) {
    return <LoadingSpinner text="Loading your reports..." />;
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
                My Reports
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Manage and track your noise pollution reports
              </p>
            </div>
          </div>

          {reports.length > 0 && (
            <button
              onClick={handleDownloadPDF}
              className="flex items-center space-x-2 px-4 py-2 bg-secondary-500 text-white rounded-lg hover:bg-secondary-600 transition-colors"
            >
              <FiDownload />
              <span>Download PDF</span>
            </button>
          )}
        </div>

        {/* Search */}
        {reports.length > 0 && (
          <div className="mb-6 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, location, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        )}

        {/* Reports Table */}
        {filteredReports.length > 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-soft overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Report
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Decibel
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Severity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredReports.map((report) => (
                    <tr key={report._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          {report.image ? (
                            <img
                              src={report.image}
                              alt=""
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                              <span className="text-xl">🔊</span>
                            </div>
                          )}
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {report.title}
                            </div>
                            <div className="text-xs text-gray-500">{report.category}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {typeof report.location === "string" ? report.location : report.location?.address || "Unknown"}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                        {(report.decibels || report.decibelLevel)} dB
                      </td>
                      <td className="px-6 py-4">
                        <SeverityBadge severity={report.severity} size="sm" />
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={report.status} size="sm" />
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        <div>{new Date(report.createdAt).toLocaleDateString()}</div>
                        <div className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => navigate(`/reports/${report._id}`)}
                            className="p-2 text-primary-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                            title="View details"
                          >
                            <FiEye />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedReport(report);
                              setShowUpdateModal(true);
                            }}
                            className="p-2 text-secondary-500 hover:text-secondary-600 hover:bg-secondary-50 dark:hover:bg-secondary-900/20 rounded-lg transition-colors"
                            title="Edit report"
                          >
                            <FiEdit />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedReport(report);
                              setShowDeleteModal(true);
                            }}
                            className="p-2 text-critical-500 hover:text-critical-600 hover:bg-critical-50 dark:hover:bg-critical-900/20 rounded-lg transition-colors"
                            title="Delete report"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden space-y-4">
              {filteredReports.map((report) => (
                <div
                  key={report._id}
                  className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-soft"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      {report.image ? (
                        <img
                          src={report.image}
                          alt=""
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                          <span className="text-2xl">🔊</span>
                        </div>
                      )}
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">{report.title}</h3>
                        <p className="text-sm text-gray-500">{report.category}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{typeof report.location === "string" ? report.location : report.location?.address || "Unknown"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <div className="flex items-center space-x-1 text-sm">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {(report.decibels || report.decibelLevel)} dB
                      </span>
                    </div>
                    <SeverityBadge severity={report.severity} size="sm" />
                    <StatusBadge status={report.status} size="sm" />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => navigate(`/reports/${report._id}`)}
                        className="p-2 text-primary-500 bg-primary-50 dark:bg-primary-900/20 rounded-lg"
                      >
                        <FiEye />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedReport(report);
                          setShowUpdateModal(true);
                        }}
                        className="p-2 text-secondary-500 bg-secondary-50 dark:bg-secondary-900/20 rounded-lg"
                      >
                        <FiEdit />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedReport(report);
                          setShowDeleteModal(true);
                        }}
                        className="p-2 text-critical-500 bg-critical-50 dark:bg-critical-900/20 rounded-lg"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState
            icon={FiFileText}
            title={reports.length === 0 ? 'No Reports Yet' : 'No Reports Found'}
            description={
              searchTerm
                ? 'No reports match your search. Try different keywords.'
                : 'You haven\'t submitted any noise reports yet. Start reporting to protect your zone!'
            }
            actionText="Create Your First Report"
            actionPath="/add-report"
          />
        )}
      </div>

      {/* Modals */}
      {showDeleteModal && selectedReport && (
        <ConfirmModal
          title="Delete Report"
          message={`Are you sure you want to delete "${selectedReport.title}"? This action cannot be undone and all associated measurements will also be deleted.`}
          confirmText="Delete"
          cancelText="Cancel"
          onConfirm={handleDelete}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedReport(null);
          }}
          variant="critical"
        />
      )}

      {showUpdateModal && selectedReport && (
        <ReportUpdateModal
          report={selectedReport}
          onClose={() => {
            setShowUpdateModal(false);
            setSelectedReport(null);
          }}
          onSuccess={(updatedReport) => {
            setReports(reports.map(r => r._id === updatedReport._id ? updatedReport : r));
            setShowUpdateModal(false);
            setSelectedReport(null);
            toast.success('Report updated successfully');
          }}
        />
      )}
    </div>
  );
};

export default MyReports;
