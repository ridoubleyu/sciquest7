import { api } from './api.js';

const PERIODS = new Set(['today', '7d', '30d', 'all']);

function validatePeriod(period) {
  if (!PERIODS.has(period)) throw new TypeError('Filter periode dashboard tidak valid.');
  return period;
}

function unwrap(response) {
  if (!response?.data || typeof response.data !== 'object') {
    throw new Error('Respons dashboard tidak memiliki data yang diperlukan.');
  }
  return response.data;
}

export async function getAdminDashboardSummary(period = '7d') {
  return unwrap(await api.get('/admin/dashboard/summary', { query: { period: validatePeriod(period) } }));
}

export async function getAdminDashboardAnalytics(period = '7d') {
  return unwrap(await api.get('/admin/dashboard/analytics', { query: { period: validatePeriod(period) } }));
}

export async function getAdminDashboardActivities(period = '7d') {
  return unwrap(await api.get('/admin/dashboard/activities', { query: { period: validatePeriod(period) } }));
}

export default {
  getAdminDashboardSummary,
  getAdminDashboardAnalytics,
  getAdminDashboardActivities
};
