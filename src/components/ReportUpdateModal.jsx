import { useState, useEffect } from 'react';
import { FiX, FiLoader } from 'react-icons/fi';
import { updateReport } from '../api/reports';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import { getApiErrorMessage } from '../utils/format';

// Values must match the server enums exactly
const formOptions = {
  category: [
    { value: 'traffic', label: 'Traffic' },
    { value: 'construction', label: 'Construction' },
    { value: 'industrial', label: 'Industrial' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'residential', label: 'Residential' },
    { value: 'entertainment', label: 'Public Event / Loudspeaker' },
    { value: 'other', label: 'Other' }
  ],
  zoneType: [
    { value: 'residential', label: 'Residential' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'industrial', label: 'Industrial' },
    { value: 'mixed', label: 'Mixed' },
    { value: 'institutional', label: 'Institutional' }
  ],
  severity: [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Moderate' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' }
  ],
  status: [
    { value: 'pending', label: 'Pending' },
    { value: 'investigated', label: 'Under Review' },
    { value: 'resolved', label: 'Resolved' }
  ]
};

const ReportUpdateModal = ({ report, onClose, onSuccess }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'other',
    zoneType: 'mixed',
    severity: 'medium',
    status: 'pending',
    address: '',
    image: '',
    decibels: '',
    lat: null,
    lng: null
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (report) {
      setFormData({
        title: report.title || '',
        description: report.description || '',
        category: report.category || 'other',
        zoneType: report.zoneType || 'mixed',
        severity: report.severity || 'medium',
        status: report.status || 'pending',
        address: typeof report.location === 'string' ? report.location : report.location?.address || '',
        image: report.image || '',
        decibels: report.decibels ?? report.decibelLevel ?? '',
        lat: typeof report.location === 'object' ? report.location?.coordinates?.lat ?? null : null,
        lng: typeof report.location === 'object' ? report.location?.coordinates?.lng ?? null : null
      });
    }
  }, [report]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (
      formData.decibels === '' ||
      isNaN(formData.decibels) ||
      formData.decibels < 0 ||
      formData.decibels > 180
    ) {
      newErrors.decibels = 'Decibel level must be between 0 and 180';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    setLoading(true);

    try {
      // Field names must match what the server PATCH endpoint expects
      const updateData = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        severity: formData.severity,
        zoneType: formData.zoneType,
        address: formData.address,
        lat: formData.lat ?? null,
        lng: formData.lng ?? null,
        image: formData.image
      };

      // Only admins are allowed to change report status
      if (isAdmin) {
        updateData.status = formData.status;
      }

      const response = await updateReport(report._id, updateData);

      if (response.success) {
        onSuccess(response.data.report);
      } else {
        toast.error(response.error || 'Failed to update report');
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error(getApiErrorMessage(error, 'Failed to update report'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-large max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Update Report</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <FiX className="text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                  errors.title ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              {errors.title && <p className="mt-1 text-sm text-critical-600">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {formOptions.category.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Address *
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                  errors.address ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              {errors.address && <p className="mt-1 text-sm text-critical-600">{errors.address}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Decibel Level *
              </label>
              <input
                type="number"
                name="decibels"
                value={formData.decibels}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                  errors.decibels ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              {errors.decibels && <p className="mt-1 text-sm text-critical-600">{errors.decibels}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Zone Type *
              </label>
              <select
                name="zoneType"
                value={formData.zoneType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {formOptions.zoneType.map(zone => (
                  <option key={zone.value} value={zone.value}>{zone.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Severity *
              </label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {formOptions.severity.map(sev => (
                  <option key={sev.value} value={sev.value}>{sev.label}</option>
                ))}
              </select>
            </div>

            {isAdmin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status (Admin only)
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  {formOptions.status.map(st => (
                    <option key={st.value} value={st.value}>{st.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Latitude
              </label>
              <input
                type="number"
                name="lat"
                value={formData.lat ?? ''}
                onChange={handleChange}
                step="any"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Longitude
              </label>
              <input
                type="number"
                name="lng"
                value={formData.lng ?? ''}
                onChange={handleChange}
                step="any"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Image URL
              </label>
              <input
                type="text"
                name="image"
                value={formData.image}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <FiLoader className="animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <span>Update Report</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportUpdateModal;
