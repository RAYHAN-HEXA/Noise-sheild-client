import apiClient from './client';

export const getStatistics = async () => {
  const response = await apiClient.get('/stats');
  return response.data;
};

export const getUserStatistics = async () => {
  const response = await apiClient.get('/stats/user');
  return response.data;
};

export const getDecibelStats = async () => {
  const response = await apiClient.get('/stats/decibel');
  return response.data;
};

export const getRecentReports = async () => {
  const response = await apiClient.get('/stats/reports');
  return response.data;
};
