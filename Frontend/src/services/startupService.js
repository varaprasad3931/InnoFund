import API from './api';

export const getMyStartup = async () => {
  const response = await API.get('/startup/me');
  return response.data;
};

export const createOrUpdateStartup = async (startupData) => {
  const response = await API.post('/startup', startupData);
  return response.data;
};

export const getAllStartups = async () => {
  const response = await API.get('/startup');
  return response.data;
};

export const getStartupById = async (id) => {
  const response = await API.get(`/startup/${id}`);
  return response.data;
};
