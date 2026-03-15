import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('parkease_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

export const zoneAPI = {
  getZones: () => api.get('/zones/'),
  seedZones: () => api.post('/zones/seed'),
};

export const reservationAPI = {
  create: (data) => api.post('/reservations/', data),
  getActive: () => api.get('/reservations/'), // In MVP, just returns all reservations for user. Frontend can filter active ones.
};

export const anprAPI = {
  entry: (data) => api.post('/anpr/entry', data),
  exit: (data) => api.post('/anpr/exit', data),
};

export const paymentAPI = {
  createOrder: (data) => api.post('/payments/create-order', data),
  verify: (data) => api.post('/payments/verify', data),
};

export default api;
