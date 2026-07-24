import { Response } from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nama, email, role, created_at FROM users ORDER BY id'
    );
    res.json(rows);
  } catch (err) {
    console.error('GET USERS ERROR:', err);
    res.status(500).json({ error: 'Gagal mengambil data user' });
  }
};

export const getUserById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      'SELECT id, nama, email, role, created_at FROM users WHERE id = ?',
      [id]
    ) as any;
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('GET USER BY ID ERROR:', err);
    res.status(500).json({ error: 'Gagal mengambil data' });
  }
};

export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const { nama, email, password, role } = req.body;

    if (!nama || !email || !password || !role) {
      return res.status(400).json({ error: 'Nama, email, password, dan role wajib diisi' });
    }
    if (!['admin', 'operator', 'viewer'].includes(role)) {
      return res.status(400).json({ error: 'Role tidak valid' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]) as any;
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email sudah terdaftar' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)',
      [nama, email, hashedPassword, role]
    ) as any;

    res.status(201).json({ id: result.insertId, nama, email, role });
  } catch (err) {
    console.error('CREATE USER ERROR:', err);
    res.status(500).json({ error: 'Gagal menambah user' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { nama, email, role } = req.body;

    if (!nama || !email || !role) {
      return res.status(400).json({ error: 'Nama, email, dan role wajib diisi' });
    }
    if (!['admin', 'operator', 'viewer'].includes(role)) {
      return res.status(400).json({ error: 'Role tidak valid' });
    }

    const [result] = await pool.query(
      'UPDATE users SET nama = ?, email = ?, role = ? WHERE id = ?',
      [nama, email, role, id]
    ) as any;

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }
    res.json({ message: 'User berhasil diperbarui' });
  } catch (err: any) {
    console.error('UPDATE USER ERROR:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email sudah dipakai user lain' });
    }
    res.status(500).json({ error: 'Gagal mengubah user' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (req.user && req.user.id === Number(id)) {
      return res.status(400).json({ error: 'Tidak bisa menghapus akun sendiri' });
    }

    const [result] = await pool.query('DELETE FROM users WHERE id = ?', [id]) as any;
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }
    res.json({ message: 'User berhasil dihapus' });
  } catch (err) {
    console.error('DELETE USER ERROR:', err);
    res.status(500).json({ error: 'Gagal menghapus user' });
  }
};
