import { Response } from 'express';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getAllJenisKegiatan = async (req: AuthRequest, res: Response) => {
  try {
    const [rows] = await pool.query('SELECT * FROM jenis_kegiatan ORDER BY id');
    res.json(rows);
  } catch (err) {
    console.error('GET JENIS_KEGIATAN ERROR:', err);
    res.status(500).json({ error: 'Gagal mengambil data jenis kegiatan' });
  }
};

export const getJenisKegiatanById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM jenis_kegiatan WHERE id = ?', [id]) as any;
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Jenis kegiatan tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('GET JENIS_KEGIATAN BY ID ERROR:', err);
    res.status(500).json({ error: 'Gagal mengambil data' });
  }
};

export const createJenisKegiatan = async (req: AuthRequest, res: Response) => {
  try {
    const { nama_jenis } = req.body;
    if (!nama_jenis) {
      return res.status(400).json({ error: 'Nama jenis wajib diisi' });
    }
    const [result] = await pool.query(
      'INSERT INTO jenis_kegiatan (nama_jenis) VALUES (?)',
      [nama_jenis]
    ) as any;
    res.status(201).json({ id: result.insertId, nama_jenis });
  } catch (err) {
    console.error('CREATE JENIS_KEGIATAN ERROR:', err);
    res.status(500).json({ error: 'Gagal menambah jenis kegiatan' });
  }
};

export const updateJenisKegiatan = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { nama_jenis } = req.body;
    if (!nama_jenis) {
      return res.status(400).json({ error: 'Nama jenis wajib diisi' });
    }
    const [result] = await pool.query(
      'UPDATE jenis_kegiatan SET nama_jenis = ? WHERE id = ?',
      [nama_jenis, id]
    ) as any;
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Jenis kegiatan tidak ditemukan' });
    }
    res.json({ id: Number(id), nama_jenis });
  } catch (err) {
    console.error('UPDATE JENIS_KEGIATAN ERROR:', err);
    res.status(500).json({ error: 'Gagal mengubah jenis kegiatan' });
  }
};

export const deleteJenisKegiatan = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM jenis_kegiatan WHERE id = ?', [id]) as any;
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Jenis kegiatan tidak ditemukan' });
    }
    res.json({ message: 'Jenis kegiatan berhasil dihapus' });
  } catch (err: any) {
    console.error('DELETE JENIS_KEGIATAN ERROR:', err);
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ error: 'Jenis kegiatan masih dipakai oleh data kegiatan, tidak bisa dihapus' });
    }
    res.status(500).json({ error: 'Gagal menghapus jenis kegiatan' });
  }
};
