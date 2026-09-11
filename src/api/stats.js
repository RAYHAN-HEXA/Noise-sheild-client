import apiClient from './client';
import { requestDeduplicator } from './dedup';

export const getStatistics = async () => {
  return requestDeduplicator.execute('getStatistics', () =>
    apiClient.get('/stats').then(r => r.data)
  );
};

export const getUserStatistics = async () => {
  return requestDeduplicator.execute('getUserStatistics', () =>
    apiClient.get('/stats/user').then(r => r.data)
  );
};

export const getDecibelStats = async () => {
  return requestDeduplicator.execute('getDecibelStats', () =>
    apiClient.get('/stats/decibel').then(r => r.data)
  );
};
