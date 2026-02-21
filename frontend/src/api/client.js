import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export const getPatients = () => api.get('/patients/');
export const createPatient = (data) => api.post('/patients/', data);

export const getConsultations = (patientId) => {
  const params = patientId ? { patient: patientId } : {};
  return api.get('/consultations/', { params });
};
export const createConsultation = (data) => api.post('/consultations/', data);
export const generateSummary = (id) =>
  api.post(`/consultations/${id}/generate-summary/`);

export default api;
