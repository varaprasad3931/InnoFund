import API from './api';

export const getAllOpportunities = async () => {
  const response = await API.get('/opportunity');
  return response.data;
};

export const getMyMatches = async () => {
  const response = await API.get('/opportunity/matches');
  return response.data;
};

export const createOpportunity = async (opportunityData) => {
  const response = await API.post('/opportunity', opportunityData);
  return response.data;
};

export const updateMatchStatus = async (matchId, status) => {
  const response = await API.put(`/opportunity/match/${matchId}`, { status });
  return response.data;
};
