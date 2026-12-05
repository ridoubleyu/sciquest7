
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.json());

// Route utama
app.get('/', (req, res) => {
    res.send('SciQuest Backend is Running!');
});

// API health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'success',
        message: 'SciQuest API is ready!'
    });
});

// Tes koneksi database
app.get('/api/db-test', async (req, res) => {
    try {
        const [result] = await db.query('SELECT DATABASE() AS database_name');

        res.json({
            status: 'success',
            message: 'MySQL connected successfully!',
            database: result[0].database_name
        });

    } catch (error) {
        console.error('Database error:', error.message);

        res.status(500).json({
            status: 'error',
            message: 'Database connection failed.'
        });
    }
});

// Menjalankan server
app.listen(PORT, () => {
    console.log(`SciQuest server running at http://localhost:${PORT}`);
});
