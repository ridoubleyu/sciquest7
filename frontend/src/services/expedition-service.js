import { api } from './api.js';

export async function getExpeditionSave() {
  const response = await api.get('/expedition/save');
  return response?.save ?? response?.data?.save ?? null;
}

export async function putExpeditionSave(state) {
  const response = await api.put('/expedition/save', { state });
  return response?.save ?? response?.data?.save ?? null;
}

export async function completeExpedition() {
  const response = await api.post('/expedition/complete', {});
  return response?.completion ?? response?.data?.completion ?? null;
}
