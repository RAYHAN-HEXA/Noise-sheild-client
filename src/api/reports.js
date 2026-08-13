import apiClient from './client';

export const getAllReports = async (params = {}) => {
  const response = await apiClient.get('/reports', { params });
  return response.data;
};

export const getRecentReports = async () => {
  const response = await apiClient.get('/reports/recent');
  return response.data;
};

export const getReportById = async (id) => {
  const response = await apiClient.get(`/reports/${id}`);
  return response.data;
};

export const getMyReports = async () => {
  const response = await apiClient.get('/reports/my-reports');
  return response.data;
};

export const createReport = async (reportData) => {
  const response = await apiClient.post('/reports', reportData);
  return response.data;
};

export const updateReport = async (id, reportData) => {
  const response = await apiClient.patch(`/reports/${id}`, reportData);
  return response.data;
};

export const deleteReport = async (id) => {
  const response = await apiClient.delete(`/reports/${id}`);
  return response.data;
};

export const getMapData = async (params = {}) => {
  const response = await apiClient.get('/reports/map-data', { params });
  return response.data;
};

export const getCategoryStats = async () => {
  const response = await apiClient.get('/reports/category-stats');
  return response.data;
};
