import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { pool } from './config/db';
import authRoutes from './routes/authRoutes';
import jenisKegiatanRoutes from './routes/jenisKegiatanRoutes';
import kegiatanRoutes from './routes/kegiatanRoutes';
import pesertaRoutes from './routes/pesertaRoutes';
import userRoutes from './routes/userRoutes';
import dashboardRoutes from './routes/dashboardRoutes';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/', (req, res) => {
  res.json({ message: 'Backend jalan!' });
});

app.get('/test-db', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS hasil');
    res.json(rows);
  } catch (err) {
    console.error('DB ERROR:', err);
    res.status(500).json({ error: 'Koneksi database gagal' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/jenis-kegiatan', jenisKegiatanRoutes);
app.use('/api/kegiatan', kegiatanRoutes);
app.use('/api/peserta', pesertaRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
