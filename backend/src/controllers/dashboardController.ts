import { Response } from 'express';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const [kegiatanCount] = await pool.query('SELECT COUNT(*) AS total FROM kegiatan') as any;
    const [pesertaCount] = await pool.query('SELECT COUNT(*) AS total FROM peserta') as any;
    const [userCount] = await pool.query('SELECT COUNT(*) AS total FROM users') as any;
    const [jenisCount] = await pool.query('SELECT COUNT(*) AS total FROM jenis_kegiatan') as any;

    const [statusDist] = await pool.query(
      'SELECT status, COUNT(*) AS jumlah FROM kegiatan GROUP BY status'
    ) as any;

    const [kegiatanTerbaru] = await pool.query(
      `SELECT k.id, k.judul, k.tanggal, k.status, j.nama_jenis
       FROM kegiatan k
       JOIN jenis_kegiatan j ON k.jenis_kegiatan_id = j.id
       ORDER BY k.created_at DESC LIMIT 5`
    ) as any;

    res.json({
      totalKegiatan: kegiatanCount[0].total,
      totalPeserta: pesertaCount[0].total,
      totalUser: userCount[0].total,
      totalJenisKegiatan: jenisCount[0].total,
      kegiatanByStatus: statusDist,
      kegiatanTerbaru,
    });
  } catch (err) {
    console.error('DASHBOARD STATS ERROR:', err);
    res.status(500).json({ error: 'Gagal mengambil data dashboard' });
  }
};
