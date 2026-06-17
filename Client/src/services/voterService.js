import api from './api';

export const voterService = {
  list: async (params = {}) => {
    const { data } = await api.get('/voters', { params });
    return data;
  },

  register: async (payload) => {
    const { data } = await api.post('/voters/register', payload);
    return data;
  },

  authenticate: async (payload) => {
    const { data } = await api.post('/voters/authenticate', payload);
    return data;
  },

  getProfile: async () => {
    const { data } = await api.get('/voters/me');
    return data;
  },
};
