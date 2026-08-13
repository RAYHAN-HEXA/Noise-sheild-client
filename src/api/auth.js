import apiClient from './client';

export const getJWT = async (firebaseUser) => {
  const response = await apiClient.post('/jwt', firebaseUser);
  return response.data;
};

export const createUser = async (userData) => {
  const response = await apiClient.post('/users', userData);
  return response.data;
};

export const getUserByEmail = async (email) => {
  const response = await apiClient.get(`/users/${email}`);
  return response.data;
};

export const getAllUsers = async () => {
  const response = await apiClient.get('/users');
  return response.data;
};
