import express from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth-middleware.js';
import {
  listUsers, createUser, getUser, updateUser, updateUserStatus,
  getUserActivity, getUserQuizHistory
} from '../controllers/admin-user-controller.js';

const router = express.Router();
const admin = [authenticateToken, authorizeRoles('admin')];
router.get('/', ...admin, listUsers);
router.post('/', ...admin, createUser);
router.get('/:id/activity', ...admin, getUserActivity);
router.get('/:id/quiz-history', ...admin, getUserQuizHistory);
router.patch('/:id/status', ...admin, updateUserStatus);
router.get('/:id', ...admin, getUser);
router.patch('/:id', ...admin, updateUser);
export default router;
