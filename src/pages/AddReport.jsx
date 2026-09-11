import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiNavigation, FiImage, FiVolume2, FiClock, FiAlertCircle, FiCheck, FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { createReport } from '../api/reports';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import { getApiErrorMessage } from '../utils/format';

const formOptions = {
  category: [
    'Traffic Noise',
    'Construction Noise',
    'Industrial Noise',
    'Public Event / Loudspeaker Noise',
    'Generator Noise',
    'Other'
  ],
  timePeriod: ['Morning', 'Afternoon', 'Evening', 'Night'],
  zoneType: [
    'Residential Area',
    'School Zone',
    'Hospital Zone',
    'Market Area',
    'Industrial Area',
    'Roadside Area',
    'Other'
  ],
  severity: ['Low', 'Moderate', 'High', 'Critical'],
  status: ['Pending', 'Under Review', 'Resolved']
};

const imageCategories = {
  'Traffic Noise': 'https://images.unsplash.com/photo-1557925722-d4080bff3894?w=800&q=80',
  'Construction Noise': 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&q=80',
  'Industrial Noise': 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=800&q=80',
  'Public Event / Loudspeaker Noise': 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
  'Generator Noise': 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=800&q=80',
  'Other': 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&q=80'
};

const AddReport = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Traffic Noise',
    location: '',
    address: '',
    description: '',
    image: '',
    decibelLevel: '',
    noiseDuration: '',
    timePeriod: 'Morning',
    zoneType: 'Residential Area',
    severity: 'Moderate',
    status: 'Pending',
    latitude: null,
    longitude: null,
    reporterName: user?.displayName || '',
    reporterEmail: user?.email || ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please login to create a report');
      navigate('/login');
      return;
    }

    if (user) {
      setFormData(prev => ({
        ...prev,
        reporterName: user.displayName || '',
        reporterEmail: user.email || ''
      }));
    }
  }, [user, isAuthenticated, navigate]);

  // Auto-update image based on category
  useEffect(() => {
    if (!formData.image && formData.category) {
      setFormData(prev => ({
        ...prev,
        image: imageCategories[formData.category] || ''
      }));
    }
  }, [formData.category, formData.image]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.description || !formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }
    if (!formData.decibelLevel) {
      newErrors.decibelLevel = 'Decibel level is required';
    } else if (isNaN(formData.decibelLevel) || formData.decibelLevel < 0 || formData.decibelLevel > 180) {
      newErrors.decibelLevel = 'Decibel level must be between 0 and 180';
    }
    if (formData.latitude && (isNaN(formData.latitude) || formData.latitude < -90 || formData.latitude > 90)) {
      newErrors.latitude = 'Latitude must be between -90 and 90';
    }
    if (formData.longitude && (isNaN(formData.longitude) || formData.longitude < -180 || formData.longitude > 180)) {
      newErrors.longitude = 'Longitude must be between -180 and 180';
    }
    if (formData.image && !isValidUrl(formData.image)) {
      newErrors.image = 'Please enter a valid URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setFetchingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData(prev => ({
          ...prev,
          latitude,
          longitude
        }));
        setFetchingLocation(false);
        toast.success('Location captured successfully');
      },
      (error) => {
        setFetchingLocation(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            toast.error('Location permission denied. Please enable location access.');
            break;
          case error.POSITION_UNAVAILABLE:
            toast.error('Location information is unavailable.');
            break;
          case error.TIMEOUT:
            toast.error('Location request timed out.');
            break;
          default:
            toast.error('An unknown error occurred while getting location.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    setLoading(true);

    try {
      // Map client values to server values
      const categoryMap = {
        'Traffic Noise': 'traffic',
        'Construction Noise': 'construction',
        'Industrial Noise': 'industrial',
        'Public Event / Loudspeaker Noise': 'entertainment',
        'Generator Noise': 'other',
        'Other': 'other'
      };

      const severityMap = {
        'Low': 'low',
        'Moderate': 'medium',
        'High': 'high',
        'Critical': 'critical'
      };

      const zoneTypeMap = {
        'Residential Area': 'residential',
        'School Zone': 'institutional',
        'Hospital Zone': 'institutional',
        'Market Area': 'commercial',
        'Industrial Area': 'industrial',
        'Roadside Area': 'mixed',
        'Other': 'mixed'
      };

      const reportData = {
        title: formData.title,
        description: formData.description,
        category: categoryMap[formData.category] || 'other',
        severity: severityMap[formData.severity] || 'medium',
        zoneType: zoneTypeMap[formData.zoneType] || 'residential',
        address: formData.location || formData.address,
        lat: formData.latitude || null,
        lng: formData.longitude || null,
        image: formData.image
      };

      const response = await createReport(reportData);

      if (response.success) {
        toast.success('Noise report submitted successfully!');
        navigate('/reports');
      } else {
        toast.error(response.error || 'Failed to submit report');
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(getApiErrorMessage(error, 'Failed to submit report. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <LoadingSpinner text="Verifying authentication..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center space-x-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <FiArrowLeft className="text-gray-600 dark:text-gray-400" />
          </button>
          <div>
            <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">
              Add Noise Report
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Report a noise pollution issue in your area
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Basic Information</h2>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Report Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Loud construction noise near school"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                    errors.title ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-critical-600 flex items-center">
                    <FiAlertCircle className="mr-1" /> {errors.title}
                  </p>
                )}
              </div>

              {/* Category & Time Period */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Noise Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    {formOptions.category.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Time Period *
                  </label>
                  <select
                    name="timePeriod"
                    value={formData.timePeriod}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    {formOptions.timePeriod.map(period => (
                      <option key={period} value={period}>{period}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Provide details about the noise issue..."
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                    errors.description ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-critical-600 flex items-center">
                    <FiAlertCircle className="mr-1" /> {errors.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Location Information</h2>

            <div className="space-y-4">
              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Area / Location Name *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g., Downtown, Mirpur-10"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                    errors.location ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {errors.location && (
                  <p className="mt-1 text-sm text-critical-600 flex items-center">
                    <FiAlertCircle className="mr-1" /> {errors.location}
                  </p>
                )}
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Detailed Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="e.g., Near Central Hospital, Road 5"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {/* Coordinates */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Latitude
                      </label>
                      <input
                        type="number"
                        name="latitude"
                        value={formData.latitude || ''}
                        onChange={handleChange}
                        step="any"
                        placeholder="e.g., 23.8223"
                        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                          errors.latitude ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
                        }`}
                      />
                      {errors.latitude && (
                        <p className="mt-1 text-sm text-critical-600">{errors.latitude}</p>
                      )}
                    </div>

                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Longitude
                      </label>
                      <input
                        type="number"
                        name="longitude"
                        value={formData.longitude || ''}
                        onChange={handleChange}
                        step="any"
                        placeholder="e.g., 90.3654"
                        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                          errors.longitude ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
                        }`}
                      />
                      {errors.longitude && (
                        <p className="mt-1 text-sm text-critical-600">{errors.longitude}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleGetCurrentLocation}
                    disabled={fetchingLocation}
                    className="w-full px-4 py-2 bg-secondary-500 text-white rounded-lg hover:bg-secondary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                  >
                    {fetchingLocation ? (
                      <>
                        <div className="spinner"></div>
                        <span>Getting...</span>
                      </>
                    ) : (
                      <>
                        <FiNavigation />
                        <span>Use My Location</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Noise Details */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Noise Details</h2>

            <div className="space-y-4">
              {/* Decibel Level & Duration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Estimated Decibel Level * (dB)
                  </label>
                  <input
                    type="number"
                    name="decibelLevel"
                    value={formData.decibelLevel}
                    onChange={handleChange}
                    placeholder="e.g., 85"
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                      errors.decibelLevel ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  />
                  {errors.decibelLevel && (
                    <p className="mt-1 text-sm text-critical-600 flex items-center">
                      <FiAlertCircle className="mr-1" /> {errors.decibelLevel}
                    </p>
                  )}
                  {!errors.decibelLevel && formData.decibelLevel && (
                    <p className="mt-1 text-sm text-gray-500">
                      {formData.decibelLevel < 55 ? 'Low risk zone' :
                       formData.decibelLevel < 71 ? 'Moderate risk zone' :
                       formData.decibelLevel < 86 ? 'High risk zone' : 'Critical risk zone'}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Noise Duration
                  </label>
                  <input
                    type="text"
                    name="noiseDuration"
                    value={formData.noiseDuration}
                    onChange={handleChange}
                    placeholder="e.g., 2 hours, All day"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Zone Type & Severity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Zone Type *
                  </label>
                  <select
                    name="zoneType"
                    value={formData.zoneType}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    {formOptions.zoneType.map(zone => (
                      <option key={zone} value={zone}>{zone}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Severity Level *
                  </label>
                  <select
                    name="severity"
                    value={formData.severity}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    {formOptions.severity.map(sev => (
                      <option key={sev} value={sev}>{sev}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Additional Information</h2>

            <div className="space-y-4">
              {/* Image URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Image Evidence (URL)
                </label>
                <div className="flex space-x-2">
                  <div className="flex-grow relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiImage className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="image"
                      value={formData.image}
                      onChange={handleChange}
                      placeholder="https://example.com/image.jpg"
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                        errors.image ? 'border-critical-500' : 'border-gray-300 dark:border-gray-600'
                      }`}
                    />
                  </div>
                  {formData.image && (
                    <div className="w-20 h-12 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={formData.image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </div>
                  )}
                </div>
                {errors.image && (
                  <p className="mt-1 text-sm text-critical-600 flex items-center">
                    <FiAlertCircle className="mr-1" /> {errors.image}
                  </p>
                )}
              </div>

              {/* Reporter Info (Read-only) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Reporter Name
                  </label>
                  <input
                    type="text"
                    value={formData.reporterName}
                    disabled
                    className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Reporter Email
                  </label>
                  <input
                    type="email"
                    value={formData.reporterEmail}
                    disabled
                    className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <FiCheck />
                  <span>Submit Report</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddReport;
