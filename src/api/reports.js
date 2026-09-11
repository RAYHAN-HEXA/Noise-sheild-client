import apiClient from './client';
import { requestDeduplicator } from './dedup';

export const getAllReports = async (params = {}) => {
  return requestDeduplicator.execute(`getAllReports:${JSON.stringify(params)}`, () =>
    apiClient.get('/reports', { params }).then(r => r.data)
  );
};

export const getRecentReports = async () => {
  return requestDeduplicator.execute('getRecentReports', () =>
    apiClient.get('/reports/recent').then(r => r.data)
  );
};

export const getReportById = async (id) => {
  return requestDeduplicator.execute(`getReportById:${id}`, () =>
    apiClient.get(`/reports/${id}`).then(r => r.data)
  );
};

export const getMyReports = async (params = {}) => {
  return requestDeduplicator.execute(`getMyReports:${JSON.stringify(params)}`, () =>
    apiClient.get('/reports/my-reports', { params }).then(r => r.data)
  );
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
  return requestDeduplicator.execute(`getMapData:${JSON.stringify(params)}`, () =>
    apiClient.get('/reports/map-data', { params }).then(r => r.data)
  );
};
