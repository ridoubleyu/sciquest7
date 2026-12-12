import express from 'express';
import {
  getAdminDashboardActivities,
  getAdminDashboardAnalytics,
  getAdminDashboardSummary
} from '../controllers/admin-dashboard-controller.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth-middleware.js';

const router = express.Router();
const requireAdmin = [authenticateToken, authorizeRoles('admin')];

router.get('/summary', ...requireAdmin, getAdminDashboardSummary);
router.get('/analytics', ...requireAdmin, getAdminDashboardAnalytics);
router.get('/activities', ...requireAdmin, getAdminDashboardActivities);

export default router;
