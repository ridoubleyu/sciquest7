import { api } from './api.js';

const base='/admin/materials';
export const listAdminMaterials=(query={})=>api.get(base,{query});
export const createAdminMaterial=(data)=>api.post(base,data);
export const getAdminMaterial=(id)=>api.get(`${base}/${encodeURIComponent(id)}`);
export const updateAdminMaterial=(id,data)=>api.patch(`${base}/${encodeURIComponent(id)}`,data);
export const setAdminMaterialStatus=(id,status)=>api.patch(`${base}/${encodeURIComponent(id)}/publish`,{status});
export const archiveAdminMaterial=(id)=>api.delete(`${base}/${encodeURIComponent(id)}`);
export const createAdminSubmaterial=(chapterId,data)=>api.post(`${base}/${encodeURIComponent(chapterId)}/submaterials`,data);
export const updateAdminSubmaterial=(id,data)=>api.patch(`${base}/submaterials/${encodeURIComponent(id)}`,data);
export const reorderAdminSubmaterials=(chapterId,orderedIds)=>api.put(`${base}/${encodeURIComponent(chapterId)}/submaterials/order`,{orderedIds});
export const setAdminSubmaterialStatus=(id,status)=>api.patch(`${base}/submaterials/${encodeURIComponent(id)}/publish`,{status});
export const archiveAdminSubmaterial=(id)=>api.delete(`${base}/submaterials/${encodeURIComponent(id)}`);
export const saveAdminContentBlocks=(id,blocks)=>api.put(`${base}/submaterials/${encodeURIComponent(id)}/contents`,{blocks});
export const listAdminMedia=(type)=>api.get(`${base}/media`,{query:{type}});
export const uploadAdminMedia=(file)=>api.post(`${base}/media`,file,{headers:{'Content-Type':file.type,'X-File-Name':encodeURIComponent(file.name)}});
