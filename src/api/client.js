import axios from 'axios';

const baseURL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

const api = axios.create({ baseURL });

// Attach the auth token (read fresh from localStorage) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token is rejected, clear it and bounce to login.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Upload a file to the local backend; returns the served URL.
export const uploadFile = async (file) => {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/uploads', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.secure_url || data.url;
};

export const getToken = () => localStorage.getItem('token');
export const isAuthed = () => Boolean(localStorage.getItem('token'));
export const logout = () => localStorage.removeItem('token');

export { baseURL };
export default api;
