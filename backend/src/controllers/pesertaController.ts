import { Response } from 'express';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getAllPeserta = async (req: AuthRequest, res: Response) => {
  try {
    const { kegiatan_id } = req.query as { kegiatan_id?: string };

    let query = `
      SELECT p.*, k.judul AS judul_kegiatan
      FROM peserta p
      JOIN kegiatan k ON p.kegiatan_id = k.id
    `;
    const params: any[] = [];

    if (kegiatan_id) {
      query += ' WHERE p.kegiatan_id = ?';
      params.push(kegiatan_id);
    }
    query += ' ORDER BY p.id DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('GET PESERTA ERROR:', err);
    res.status(500).json({ error: 'Gagal mengambil data peserta' });
  }
};

export const getPesertaById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(`
      SELECT p.*, k.judul AS judul_kegiatan
      FROM peserta p
      JOIN kegiatan k ON p.kegiatan_id = k.id
      WHERE p.id = ?
    `, [id]) as any;
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Peserta tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('GET PESERTA BY ID ERROR:', err);
    res.status(500).json({ error: 'Gagal mengambil data' });
  }
};

export const createPeserta = async (req: AuthRequest, res: Response) => {
  try {
    const { kegiatan_id, nama, email, no_hp } = req.body;

    if (!kegiatan_id || !nama) {
      return res.status(400).json({ error: 'Kegiatan dan nama peserta wajib diisi' });
    }

    const [kegiatanCheck] = await pool.query(
      'SELECT id FROM kegiatan WHERE id = ?',
      [kegiatan_id]
    ) as any;
    if (kegiatanCheck.length === 0) {
      return res.status(400).json({ error: 'Kegiatan tidak valid' });
    }

    const [result] = await pool.query(
      'INSERT INTO peserta (kegiatan_id, nama, email, no_hp) VALUES (?, ?, ?, ?)',
      [kegiatan_id, nama, email || null, no_hp || null]
    ) as any;

    res.status(201).json({ id: result.insertId, nama });
  } catch (err) {
    console.error('CREATE PESERTA ERROR:', err);
    res.status(500).json({ error: 'Gagal menambah peserta' });
  }
};

export const updatePeserta = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { nama, email, no_hp } = req.body;

    if (!nama) {
      return res.status(400).json({ error: 'Nama peserta wajib diisi' });
    }

    const [result] = await pool.query(
      'UPDATE peserta SET nama = ?, email = ?, no_hp = ? WHERE id = ?',
      [nama, email || null, no_hp || null, id]
    ) as any;

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Peserta tidak ditemukan' });
    }
    res.json({ message: 'Peserta berhasil diperbarui' });
  } catch (err) {
    console.error('UPDATE PESERTA ERROR:', err);
    res.status(500).json({ error: 'Gagal mengubah peserta' });
  }
};

export const deletePeserta = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM peserta WHERE id = ?', [id]) as any;
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Peserta tidak ditemukan' });
    }
    res.json({ message: 'Peserta berhasil dihapus' });
  } catch (err) {
    console.error('DELETE PESERTA ERROR:', err);
    res.status(500).json({ error: 'Gagal menghapus peserta' });
  }
};
