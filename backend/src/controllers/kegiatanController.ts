import { Response } from 'express';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getAllKegiatan = async (req: AuthRequest, res: Response) => {
  try {
    const { search, jenis_kegiatan_id, status, page = '1', limit = '10' } = req.query as {
      search?: string;
      jenis_kegiatan_id?: string;
      status?: string;
      page?: string;
      limit?: string;
    };

    const conditions: string[] = [];
    const params: any[] = [];

    if (search) {
      conditions.push('k.judul LIKE ?');
      params.push(`%${search}%`);
    }
    if (jenis_kegiatan_id) {
      conditions.push('k.jenis_kegiatan_id = ?');
      params.push(jenis_kegiatan_id);
    }
    if (status) {
      conditions.push('k.status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const offset = (pageNum - 1) * limitNum;

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM kegiatan k ${whereClause}`,
      params
    ) as any;
    const total = countRows[0].total;

    const dataQuery = `
      SELECT k.*, j.nama_jenis
      FROM kegiatan k
      JOIN jenis_kegiatan j ON k.jenis_kegiatan_id = j.id
      ${whereClause}
      ORDER BY k.id DESC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await pool.query(dataQuery, [...params, limitNum, offset]);

    res.json({
      data: rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error('GET KEGIATAN ERROR:', err);
    res.status(500).json({ error: 'Gagal mengambil data kegiatan' });
  }
};

export const getKegiatanById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(`
      SELECT k.*, j.nama_jenis
      FROM kegiatan k
      JOIN jenis_kegiatan j ON k.jenis_kegiatan_id = j.id
      WHERE k.id = ?
    `, [id]) as any;
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Kegiatan tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('GET KEGIATAN BY ID ERROR:', err);
    res.status(500).json({ error: 'Gagal mengambil data' });
  }
};

export const createKegiatan = async (req: AuthRequest, res: Response) => {
  try {
    const { judul, jenis_kegiatan_id, tanggal, lokasi, status } = req.body;
    if (!judul || !jenis_kegiatan_id || !tanggal) {
      return res.status(400).json({ error: 'Judul, jenis kegiatan, dan tanggal wajib diisi' });
    }
    const [jenisCheck] = await pool.query(
      'SELECT id FROM jenis_kegiatan WHERE id = ?',
      [jenis_kegiatan_id]
    ) as any;
    if (jenisCheck.length === 0) {
      return res.status(400).json({ error: 'Jenis kegiatan tidak valid' });
    }
    const [result] = await pool.query(
      'INSERT INTO kegiatan (judul, jenis_kegiatan_id, tanggal, lokasi, status) VALUES (?, ?, ?, ?, ?)',
      [judul, jenis_kegiatan_id, tanggal, lokasi || null, status || 'draft']
    ) as any;
    res.status(201).json({ id: result.insertId, judul });
  } catch (err) {
    console.error('CREATE KEGIATAN ERROR:', err);
    res.status(500).json({ error: 'Gagal menambah kegiatan' });
  }
};

export const updateKegiatan = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { judul, jenis_kegiatan_id, tanggal, lokasi, status } = req.body;
    if (!judul || !jenis_kegiatan_id || !tanggal) {
      return res.status(400).json({ error: 'Judul, jenis kegiatan, dan tanggal wajib diisi' });
    }
    const [result] = await pool.query(
      'UPDATE kegiatan SET judul = ?, jenis_kegiatan_id = ?, tanggal = ?, lokasi = ?, status = ? WHERE id = ?',
      [judul, jenis_kegiatan_id, tanggal, lokasi || null, status || 'draft', id]
    ) as any;
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Kegiatan tidak ditemukan' });
    }
    res.json({ message: 'Kegiatan berhasil diperbarui' });
  } catch (err) {
    console.error('UPDATE KEGIATAN ERROR:', err);
    res.status(500).json({ error: 'Gagal mengubah kegiatan' });
  }
};

export const deleteKegiatan = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM kegiatan WHERE id = ?', [id]) as any;
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Kegiatan tidak ditemukan' });
    }
    res.json({ message: 'Kegiatan berhasil dihapus' });
  } catch (err) {
    console.error('DELETE KEGIATAN ERROR:', err);
    res.status(500).json({ error: 'Gagal menghapus kegiatan' });
  }
};

export const uploadPosterKegiatan = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.file) {
      return res.status(400).json({ error: 'File poster wajib diunggah' });
    }
    const [result] = await pool.query(
      'UPDATE kegiatan SET poster = ? WHERE id = ?',
      [req.file.filename, id]
    ) as any;
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Kegiatan tidak ditemukan' });
    }
    res.json({ message: 'Poster berhasil diunggah', poster: req.file.filename });
  } catch (err) {
    console.error('UPLOAD POSTER ERROR:', err);
    res.status(500).json({ error: 'Gagal mengunggah poster' });
  }
};
