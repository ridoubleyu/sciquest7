import { api } from './api.js';

const base = '/admin/quizzes';
const key = (value) => encodeURIComponent(value);
export const listAdminQuizzes = (query = {}) => api.get(base, { query });
export const createAdminQuiz = (data) => api.post(base, data);
export const getAdminQuiz = (id) => api.get(`${base}/${key(id)}`);
export const updateAdminQuiz = (id, data) => api.patch(`${base}/${key(id)}`, data);
export const setAdminQuizStatus = (id, status) => api.patch(`${base}/${key(id)}/publish`, { status });
export const archiveAdminQuiz = (id) => api.delete(`${base}/${key(id)}`);
export const addAdminQuestion = (id, data) => api.post(`${base}/${key(id)}/questions`, data);
export const updateAdminQuestion = (id, questionId, data) => api.patch(`${base}/${key(id)}/questions/${key(questionId)}`, data);
export const deleteAdminQuestion = (id, questionId) => api.delete(`${base}/${key(id)}/questions/${key(questionId)}`);
export const reorderAdminQuestions = (id, questionIds) => api.put(`${base}/${key(id)}/question-order`, { questionIds });
export const getAdminQuizPreview = (id) => api.get(`${base}/${key(id)}/preview`);
export const listAdminQuizAttempts = (id, query = {}) => api.get(`${base}/${key(id)}/attempts`, { query });
export const getAdminQuizAttempt = (id, attemptId) => api.get(`${base}/${key(id)}/attempts/${key(attemptId)}`);
