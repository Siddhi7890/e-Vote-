import api from './api';
import axios from 'axios';
import { API_BASE_URL, VOTER_TOKEN_KEY } from '../utils/constants';
import { getItem } from '../utils/storage';

const voterApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

voterApi.interceptors.request.use((config) => {
  const token = getItem(VOTER_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const voteService = {
  cast: async (payload) => {
    const { data } = await voterApi.post('/votes/cast', payload);
    return data;
  },

  checkStatus: async (electionId) => {
    const { data } = await voterApi.get(`/votes/check/${electionId}`);
    return data;
  },

  getResults: async (electionId) => {
    const { data } = await api.get(`/votes/election/${electionId}/results`);
    return data;
  },
};
