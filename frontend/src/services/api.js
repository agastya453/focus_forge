import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// ===== Goals =====
export const getGoals = () => api.get('/goals').then(r => r.data);
export const createGoal = (data) => api.post('/goals', data).then(r => r.data);

// ===== Sessions =====
export const getSessions = (date) => {
  const params = date ? { date } : {};
  return api.get('/sessions', { params }).then(r => r.data);
};
export const createSession = (data) => api.post('/sessions', data).then(r => r.data);

// ===== Notes =====
export const getNotes = () => api.get('/notes').then(r => r.data);
export const createNote = (data) => api.post('/notes', data).then(r => r.data);
export const updateNote = (id, data) => api.put(`/notes/${id}`, data).then(r => r.data);
export const deleteNote = (id) => api.delete(`/notes/${id}`).then(r => r.data);

// ===== Progress =====
export const getProgress = () => api.get('/progress').then(r => r.data);

// ===== Weekly Summary =====
export const getWeeklySummary = () => api.get('/weekly-summary').then(r => r.data);

export default api;
