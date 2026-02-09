import axios from 'axios';

export const BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: `${BASE_URL}/api/`,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Auth helpers ───────────────────────────────────────────
export const loginUser = (username, password) =>
  api.post('users/login/', { username, password });

export const registerStudent = (data) =>
  api.post('users/register/student/', data);

export const registerAuthority = (data) =>
  api.post('users/register/authority/', data);

// ─── Complaint helpers ──────────────────────────────────────
export const analyzeComplaint = (text) =>
  api.post('complaints/analyze/', { text });

export const submitComplaint = (data) =>
  api.post('complaints/', data);

export const getComplaints = () =>
  api.get('complaints/');

export default api;
