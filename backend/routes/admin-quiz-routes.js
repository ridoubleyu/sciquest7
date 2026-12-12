import express from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth-middleware.js';
import {
  listQuizzes, createQuiz, getQuiz, updateQuiz, createQuestion, updateQuestion,
  deleteQuestion, reorderQuestions, publishQuiz, archiveQuiz, previewQuiz,
  listAttempts, getAttempt
} from '../controllers/admin-quiz-controller.js';

const router = express.Router();
router.use(authenticateToken, authorizeRoles('admin'));
router.get('/', listQuizzes);
router.post('/', createQuiz);
router.get('/:id/preview', previewQuiz);
router.get('/:id/attempts', listAttempts);
router.get('/:id/attempts/:attemptId', getAttempt);
router.get('/:id', getQuiz);
router.patch('/:id', updateQuiz);
router.patch('/:id/publish', publishQuiz);
router.delete('/:id', archiveQuiz);
router.post('/:id/questions', createQuestion);
router.put('/:id/question-order', reorderQuestions);
router.patch('/:id/questions/:questionId', updateQuestion);
router.delete('/:id/questions/:questionId', deleteQuestion);
export default router;
