import API from './api';

export const runInitialEvaluation = async () => {
  const response = await API.post('/evaluation/evaluate');
  return response.data;
};

export const startVCInterview = async () => {
  const response = await API.post('/evaluation/interview', { action: 'start' });
  return response.data;
};

export const submitInterviewAnswer = async (answer) => {
  const response = await API.post('/evaluation/interview', { answer });
  return response.data;
};

export const getMyEvaluation = async () => {
  const response = await API.get('/evaluation/me');
  return response.data;
};

export const getEvaluationByStartupId = async (startupId) => {
  const response = await API.get(`/evaluation/startup/${startupId}`);
  return response.data;
};
