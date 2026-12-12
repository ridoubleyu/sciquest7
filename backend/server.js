
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import db from './config/db.js';

// =========================================================
// SCIQUEST 7 — ROUTES
// =========================================================

import authRoutes from './routes/auth-routes.js';
import adminAuthRoutes from './routes/admin-auth-routes.js';
import adminDashboardRoutes from './routes/admin-dashboard-routes.js';
import adminMateriRoutes from './routes/admin-materi-routes.js';
import adminQuizRoutes from './routes/admin-quiz-routes.js';
import adminUserRoutes from './routes/admin-user-routes.js';
import adminChallengeRoutes from './routes/admin-challenge-routes.js';
import adminMonitoringRoutes from './routes/admin-monitoring-routes.js';
import materiRoutes from './routes/materi-routes.js';
import tantanganRoutes from './routes/tantangan-routes.js';
import kuisRoutes from './routes/kuis-routes.js';
import profilRoutes from './routes/profil-routes.js';
import progresRoutes from './routes/progres-routes.js';

// =========================================================
// SCIQUEST 7 — MAIN SERVER
// File: backend/server.js
// =========================================================

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// =========================================================
// 1. CORS CONFIGURATION
// =========================================================

const defaultOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

const configuredOrigins = (
  process.env.CORS_ORIGINS || ''
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.FRONTEND_URL) {
  configuredOrigins.push(
    process.env.FRONTEND_URL.trim()
  );
}

const allowedOrigins = new Set([
  ...defaultOrigins,
  ...configuredOrigins
]);

app.disable('x-powered-by');

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }

    return callback(
      new Error('Origin tidak diizinkan oleh CORS.')
    );
  },

  methods: [
    'GET',
    'POST',
    'PUT',
    'PATCH',
    'DELETE',
    'OPTIONS'
  ],

  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-File-Name'
  ],

  optionsSuccessStatus: 204
}));

// =========================================================
// 2. BODY PARSER
// =========================================================

app.use(express.json({
  limit: '1mb'
}));

app.use(express.urlencoded({
  extended: true,
  limit: '1mb'
}));

// =========================================================
// 3. ROOT ROUTE
// =========================================================

app.get('/', (req, res) => {
  res.status(200).send(
    'SciQuest Backend is Running!'
  );
});

// =========================================================
// 4. API HEALTH CHECK
// =========================================================

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'SciQuest API is ready!',
    timestamp: new Date().toISOString()
  });
});

// =========================================================
// 5. DATABASE CONNECTION TEST
// =========================================================

app.get('/api/db-test', async (req, res) => {
  try {
    const [result] = await db.query(
      'SELECT DATABASE() AS database_name'
    );

    const databaseName =
      result[0]?.database_name;

    if (!databaseName) {
      return res.status(500).json({
        status: 'error',
        message: 'Tidak ada database yang dipilih.'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'MySQL connected successfully!',
      database: databaseName
    });

  } catch (error) {
    console.error(
      '[DATABASE ERROR]',
      error.message
    );

    return res.status(500).json({
      status: 'error',
      message: 'Database connection failed.'
    });
  }
});

// =========================================================
// 6. AUTHENTICATION ROUTES
// =========================================================

app.use('/api/auth', authRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin/materials', adminMateriRoutes);
app.use('/api/admin/quizzes', adminQuizRoutes);
app.use('/api/admin/challenges', adminChallengeRoutes);
app.use('/api/admin/monitoring', adminMonitoringRoutes);
app.use('/media/materials', express.static(path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'uploads/materials'), {
  fallthrough: false,
  maxAge: '1h',
  setHeaders(response) { response.setHeader('X-Content-Type-Options', 'nosniff'); }
}));

// =========================================================
// 7. MATERI ROUTES
// =========================================================

app.use('/api', materiRoutes);

// =========================================================
// 8. TANTANGAN ROUTES
// =========================================================

app.use('/api', tantanganRoutes);

// =========================================================
// 9. KUIS ROUTES
// =========================================================

app.use('/api', kuisRoutes);

// =========================================================
// 10. PROFIL ROUTES
// =========================================================

app.use('/api/profile', profilRoutes);

// =========================================================
// 11. PROGRES ROUTES
// =========================================================

/**
 * GET /api/progress
 *
 * Mengambil seluruh progres pengguna.
 *
 * PATCH /api/progress/subchapters/:id
 *
 * Memperbarui status penyelesaian subbab.
 *
 * Kedua endpoint membutuhkan JWT.
 */

app.use('/api/progress', progresRoutes);

// =========================================================
// 12. 404 HANDLER
// =========================================================

app.use((req, res) => {
  return res.status(404).json({
    status: 'error',
    message: 'Endpoint tidak ditemukan.',
    path: req.originalUrl
  });
});

// =========================================================
// 13. GLOBAL ERROR HANDLER
// =========================================================

app.use((error, req, res, next) => {
  console.error(
    '[SERVER ERROR]',
    error.message
  );

  if (res.headersSent) {
    return next(error);
  }

  if (
    error instanceof SyntaxError &&
    error.status === 400 &&
    'body' in error
  ) {
    return res.status(400).json({
      status: 'error',
      message: 'Format JSON request tidak valid.'
    });
  }

  const statusCode = Number(
    error.statusCode ||
    error.status ||
    500
  );

  const safeStatusCode =
    statusCode >= 400 && statusCode < 600
      ? statusCode
      : 500;

  const message = safeStatusCode >= 500
    ? 'Terjadi kesalahan pada server.'
    : error.message;

  return res.status(safeStatusCode).json({
    status: 'error',
    message
  });
});

// =========================================================
// 14. START SERVER
// =========================================================

const server = app.listen(PORT, () => {
  console.log('');
  console.log('======================================');
  console.log('       SCIQUEST 7 BACKEND');
  console.log('======================================');
  console.log(`Server     : http://localhost:${PORT}`);
  console.log(`Health     : http://localhost:${PORT}/api/health`);
  console.log(`Database   : http://localhost:${PORT}/api/db-test`);
  console.log(`Auth       : http://localhost:${PORT}/api/auth`);
  console.log(`Materi     : http://localhost:${PORT}/api/chapters`);
  console.log(`Tantangan  : http://localhost:${PORT}/api/challenges`);
  console.log(`Kuis       : http://localhost:${PORT}/api/quizzes`);
  console.log(`Profil     : http://localhost:${PORT}/api/profile`);
  console.log(`Progres    : http://localhost:${PORT}/api/progress`);
  console.log('======================================');
  console.log('');
});

// =========================================================
// 15. SERVER ERROR
// =========================================================

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(
      `Port ${PORT} sedang digunakan.`
    );
  } else {
    console.error(
      '[SERVER START ERROR]',
      error.message
    );
  }

  process.exitCode = 1;
});

// =========================================================
// 16. GRACEFUL SHUTDOWN
// =========================================================

let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(
    `\n[SCIQUEST] Menerima ${signal}.`
  );

  server.close(async () => {
    try {
      await db.end();

      console.log(
        '[SCIQUEST] Server dan koneksi MySQL ditutup.'
      );

      process.exitCode = 0;

    } catch (error) {
      console.error(
        '[SHUTDOWN ERROR]',
        error.message
      );

      process.exitCode = 1;
    }
  });
}

process.once('SIGINT', () => {
  shutdown('SIGINT');
});

process.once('SIGTERM', () => {
  shutdown('SIGTERM');
});
