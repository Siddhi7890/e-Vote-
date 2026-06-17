import api from './api';

export const auditService = {
  getLogs: async (params = {}) => {
    const { data } = await api.get('/audit', { params });
    return data;
  },

  getStats: async () => {
    const { data } = await api.get('/audit/stats');
    return data;
  },
};
