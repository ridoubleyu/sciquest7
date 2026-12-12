import express from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth-middleware.js';
import { getMonitoringOverview, listMonitoredStudents, getStudentMonitoringOverview, getStudentChallengeHistory, getStudentQuizHistory, getStudentXpHistory, getStudentActivityHistory } from '../controllers/admin-monitoring-controller.js';

const router=express.Router();
router.use(authenticateToken,authorizeRoles('admin'));
router.get('/overview',getMonitoringOverview);
router.get('/students',listMonitoredStudents);
router.get('/students/:studentId/challenges',getStudentChallengeHistory);
router.get('/students/:studentId/quizzes',getStudentQuizHistory);
router.get('/students/:studentId/xp',getStudentXpHistory);
router.get('/students/:studentId/activities',getStudentActivityHistory);
router.get('/students/:studentId',getStudentMonitoringOverview);
export default router;
