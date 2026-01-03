import api from './api';

export const getPatients = () => api.get('/patients');
export const getPatientById = (id) => api.get(`/patients/${id}`);

export const getFollowups = () => api.get('/followups');
export const createFollowup = (data) => api.post('/followups', data);
export const updateFollowup = (id, data) => api.put(`/followups/${id}`, data);

export const getMedications = () => api.get('/medications');
export const createMedication = (data) => api.post('/medications', data);

export const getRecords = () => api.get('/records');
export const createRecord = (data) => api.post('/records', data);

export const getBilling = () => api.get('/billing');

