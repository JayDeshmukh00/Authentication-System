import axios from 'axios';

// ── Axios instance with base URL ──────────────────────────────────────────────
// "proxy" in package.json forwards /api/* to http://localhost:5000 in dev.
// In production, set REACT_APP_API_URL to your deployed backend URL.
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach JWT token to every request ───────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 globally ────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If token expired or invalid, clear storage and reload
    if (error.response?.status === 401) {
      const msg = error.response?.data?.message || '';
      if (msg.includes('expired') || msg.includes('invalid') || msg.includes('no token')) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
        // Let the AuthContext handle the redirect via state
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth API functions ────────────────────────────────────────────────────────

export const registerUser = async (name, email, password) => {
  const { data } = await api.post('/auth/register', { name, email, password });
  return data; // { token, user, message }
};

export const loginUser = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password });
  return data; // { token, user, message }
};

export const getProfile = async () => {
  const { data } = await api.get('/user/profile');
  return data; // { user }
};

export const updateProfile = async (name) => {
  const { data } = await api.put('/user/profile', { name });
  return data;
};

export default api;
