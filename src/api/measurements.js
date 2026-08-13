import apiClient from './client';

export const createMeasurement = async (measurementData) => {
  const response = await apiClient.post('/measurements', measurementData);
  return response.data;
};

export const getReportMeasurements = async (reportId) => {
  const response = await apiClient.get(`/measurements/report/${reportId}`);
  return response.data;
};

export const getMyMeasurements = async () => {
  const response = await apiClient.get('/measurements/my-measurements');
  return response.data;
};

export const getMeasurementStats = async (reportId) => {
  const response = await apiClient.get(`/measurements/stats/${reportId}`);
  return response.data;
};

export const getUserActivity = async () => {
  const response = await apiClient.get('/measurements/my-activity');
  return response.data;
};
