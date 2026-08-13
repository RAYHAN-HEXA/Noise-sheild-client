import { useState, useEffect } from 'react';
import { FiX, FiLoader } from 'react-icons/fi';
import { createMeasurement } from '../api/measurements';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const MeasurementModal = ({ report, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    reportId: report?._id || '',
    reportTitle: report?.title || '',
    category: report?.category || '',
    location: report?.location || '',
    decibelLevel: '',
    measurementNote: '',
    measurementTime: '',
    additionalInfo: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (report) {
      setFormData(prev => ({
        ...prev,
        reportId: report._id,
        reportTitle: report.title,
        category: report.category,
        location: report.location
      }));
    }
  }, [report]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.decibelLevel || isNaN(formData.decibelLevel) || formData.decibelLevel < 0 || formData.decibelLevel > 180) {
      newErrors.decibelLevel = 'Decibel level must be between 0 and 180';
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
      const measurementData = {
        ...formData,
        decibelLevel: Number(formData.decibelLevel)
      };

      const response = await createMeasurement(measurementData);

      if (response.success) {
        toast.success('Measurement added successfully');
        onSuccess(response.data);
      } else {
        toast.error(response.message || 'Failed to add measurement');
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.message || 'Failed to add measurement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-large max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Add Noise Measurement</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <FiX className="text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-4">
            <p className="text-sm font-medium text-gray-900 dark:text-white">{report?.title}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">{report?.location}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Decibel Level (dB) *
            </label>
            <input
              type="number"
              name="decibelLevel"
              value={formData.decibelLevel}
              onChange={handleChange}
              placeholder="e.g., 88"
              className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                errors.decibelLevel ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
              }`}
            />
            {errors.decibelLevel && <p className="mt-1 text-sm text-critical-600">{errors.decibelLevel}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Measurement Note
            </label>
            <textarea
              name="measurementNote"
              value={formData.measurementNote}
              onChange={handleChange}
              rows={2}
              placeholder="Describe what you heard..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Measurement Time
            </label>
            <input
              type="time"
              name="measurementTime"
              value={formData.measurementTime}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Additional Information
            </label>
            <textarea
              name="additionalInfo"
              value={formData.additionalInfo}
              onChange={handleChange}
              rows={2}
              placeholder="Any other details..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          {/* Info about who is submitting */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
            <p className="text-sm text-blue-800 dark:text-blue-300">
              Submitting as: <span className="font-medium">{user?.name}</span> ({user?.email})
            </p>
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
                  <span>Adding...</span>
                </>
              ) : (
                <span>Add Measurement</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MeasurementModal;
