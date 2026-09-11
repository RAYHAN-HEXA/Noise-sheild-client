import apiClient from './client';
import { requestDeduplicator } from './dedup';

export const createMeasurement = async (measurementData) => {
  const response = await apiClient.post('/measurements', measurementData);
  return response.data;
};

export const getReportMeasurements = async (reportId) => {
  return requestDeduplicator.execute(`getReportMeasurements:${reportId}`, () =>
    apiClient.get(`/measurements/report/${reportId}`).then(r => r.data)
  );
};

export const getMyMeasurements = async (params = {}) => {
  return requestDeduplicator.execute(`getMyMeasurements:${JSON.stringify(params)}`, () =>
    apiClient.get('/measurements/my-measurements', { params }).then(r => r.data)
  );
};

export const getMeasurementStats = async (reportId) => {
  return requestDeduplicator.execute(`getMeasurementStats:${reportId}`, () =>
    apiClient.get(`/measurements/stats/${reportId}`).then(r => r.data)
  );
};

export const getUserActivity = async () => {
  return requestDeduplicator.execute('getUserActivity', () =>
    apiClient.get('/measurements/my-activity').then(r => r.data)
  );
};
