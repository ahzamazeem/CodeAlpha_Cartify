import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 20000 });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(response => response, error => {
  const currentToken = localStorage.getItem('token');
  const requestToken = error.config?.headers?.Authorization;
  if (error.response?.status === 401 && currentToken && requestToken === `Bearer ${currentToken}` && !error.config?.url?.includes('/auth/login')) window.dispatchEvent(new Event('cartify-session-expired'));
  return Promise.reject(error);
});
export default api;
