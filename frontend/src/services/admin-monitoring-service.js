import { api } from './api.js';

const base='/admin/monitoring';
const id=(value)=>encodeURIComponent(value);
const unpack=(response)=>{if(response?.data&&typeof response.data==='object')return response.data;return response;};
export async function getMonitoringOverview(query={}){return unpack(await api.get(`${base}/overview`,{query}));}
export async function getMonitoredStudents(query={}){return unpack(await api.get(`${base}/students`,{query}));}
export async function getStudentMonitoring(idValue){return unpack(await api.get(`${base}/students/${id(idValue)}`));}
export async function getStudentChallenges(idValue,query={}){return unpack(await api.get(`${base}/students/${id(idValue)}/challenges`,{query}));}
export async function getStudentQuizzes(idValue,query={}){return unpack(await api.get(`${base}/students/${id(idValue)}/quizzes`,{query}));}
export async function getStudentXpHistory(idValue,query={}){return unpack(await api.get(`${base}/students/${id(idValue)}/xp`,{query}));}
export async function getStudentActivities(idValue,query={}){return unpack(await api.get(`${base}/students/${id(idValue)}/activities`,{query}));}
