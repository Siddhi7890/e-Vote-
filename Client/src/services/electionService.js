import api from './api';

export const electionService = {
  list: async (params = {}) => {
    const { data } = await api.get('/elections', { params });
    return data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/elections/${id}`);
    return data;
  },

  create: async (payload) => {
    const { data } = await api.post('/elections', payload);
    return data;
  },

  updateStatus: async (id, status) => {
    const { data } = await api.patch(`/elections/${id}/status`, { status });
    return data;
  },

  getActive: async (city) => {
    const { data } = await api.get('/elections/active', { params: city ? { city } : {} });
    return data;
  },
};
