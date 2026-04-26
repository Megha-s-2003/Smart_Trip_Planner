import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({ baseURL: API_BASE });

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const orig = err.config;
    if (err.response?.status === 401 && !orig._retry) {
      orig._retry = true;
      const refresh = localStorage.getItem('refresh_token');
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_BASE}/token/refresh/`, { refresh });
          localStorage.setItem('access_token', data.access);
          orig.headers.Authorization = `Bearer ${data.access}`;
          return api(orig);
        } catch {
          localStorage.clear();
          window.location.href = '/';
        }
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  profile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.put('/auth/profile/', data),
};

export const destinationAPI = {
  list: (search = '') => api.get(`/destinations/?search=${search}`),
  detail: (id) => api.get(`/destinations/${id}/`),
};

export const tripAPI = {
  generate: (data) => api.post('/trips/generate/', data),
  list: () => api.get('/trips/'),
  detail: (id) => api.get(`/trips/${id}/`),
};

export const bookingAPI = {
  create: (data) => api.post('/bookings/create/', data),
  list: () => api.get('/bookings/'),
  cancel: (id) => api.post(`/bookings/${id}/cancel/`),
};

export const transportAPI = {
  search: (params) => api.get('/transport/', { params }),
};

export default api;