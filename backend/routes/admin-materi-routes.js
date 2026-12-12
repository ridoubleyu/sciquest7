import express from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth-middleware.js';
import {
  listMaterials, createMaterial, getMaterial, updateMaterial, archiveMaterial,
  createSubmaterial, updateSubmaterial, archiveSubmaterial, reorderSubmaterials, saveContentBlocks,
  publishMaterial, publishSubmaterial, listMedia, uploadMaterialMedia
} from '../controllers/admin-materi-controller.js';

const router = express.Router();
const admin = [authenticateToken, authorizeRoles('admin')];
router.get('/media', ...admin, listMedia);
router.post('/media', ...admin, express.raw({ type: () => true, limit: '100mb' }), uploadMaterialMedia);
router.get('/', ...admin, listMaterials);
router.post('/', ...admin, createMaterial);
router.get('/:id/submaterials', ...admin, getMaterial);
router.put('/:id/submaterials/order', ...admin, reorderSubmaterials);
router.post('/:id/submaterials', ...admin, createSubmaterial);
router.patch('/:id/publish', ...admin, publishMaterial);
router.patch('/submaterials/:id/publish', ...admin, publishSubmaterial);
router.put('/submaterials/:id/contents', ...admin, saveContentBlocks);
router.patch('/submaterials/:id', ...admin, updateSubmaterial);
router.delete('/submaterials/:id', ...admin, archiveSubmaterial);
router.get('/:id', ...admin, getMaterial);
router.patch('/:id', ...admin, updateMaterial);
router.delete('/:id', ...admin, archiveMaterial);
export default router;
