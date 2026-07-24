import { Response, Request } from 'express';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';

export const generateResetToken = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const [userCheck] = await pool.query('SELECT id FROM users WHERE id = ?', [id]) as any;
    if (userCheck.length === 0) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiredAt = new Date(Date.now() + 60 * 60 * 1000); // berlaku 1 jam

    await pool.query(
      'UPDATE users SET reset_token = ?, reset_token_expired_at = ? WHERE id = ?',
      [token, expiredAt, id]
    );

    // Catatan: pengiriman email lewat SMTP bersifat opsional di soal.
    // Untuk sekarang, token dikembalikan langsung di response supaya admin
    // bisa menyampaikannya manual ke user. Bagian kirim email bisa ditambah
    // belakangan kalau waktu memungkinkan (pakai nodemailer + App Password Gmail).
    res.json({ message: 'Token reset password berhasil dibuat', token, expiredAt });
  } catch (err) {
    console.error('GENERATE RESET TOKEN ERROR:', err);
    res.status(500).json({ error: 'Gagal membuat token reset password' });
  }
};

export const confirmPasswordReset = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token dan password baru wajib diisi' });
    }

    const [rows] = await pool.query(
      'SELECT id, reset_token_expired_at FROM users WHERE reset_token = ?',
      [token]
    ) as any;
    const user = rows[0];

    if (!user) {
      return res.status(400).json({ error: 'Token tidak valid' });
    }
    if (new Date(user.reset_token_expired_at) < new Date()) {
      return res.status(400).json({ error: 'Token sudah kedaluwarsa' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query(
      'UPDATE users SET password = ?, reset_token = NULL, reset_token_expired_at = NULL WHERE id = ?',
      [hashedPassword, user.id]
    );

    res.json({ message: 'Password berhasil direset, silakan login dengan password baru' });
  } catch (err) {
    console.error('CONFIRM RESET ERROR:', err);
    res.status(500).json({ error: 'Gagal mereset password' });
  }
};
