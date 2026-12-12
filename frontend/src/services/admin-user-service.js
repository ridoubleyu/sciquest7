import { api } from './api.js';

const base = '/admin/users';
export const getAdminUsers = (query) => api.get(base, { query });
export const createAdminUser = (data) => api.post(base, data);
export const getAdminUser = (id) => api.get(`${base}/${encodeURIComponent(id)}`);
export const updateAdminUser = (id, data) => api.patch(`${base}/${encodeURIComponent(id)}`, data);
export const setAdminUserStatus = (id, isActive) => api.patch(`${base}/${encodeURIComponent(id)}/status`, { isActive });
export const getAdminUserActivity = (id) => api.get(`${base}/${encodeURIComponent(id)}/activity`);
