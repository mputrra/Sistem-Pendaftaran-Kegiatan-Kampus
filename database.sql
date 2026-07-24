CREATE DATABASE IF NOT EXISTS pendaftaran_kegiatan;
USE pendaftaran_kegiatan;

CREATE TABLE jenis_kegiatan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_jenis VARCHAR(255) NOT NULL
);

CREATE TABLE kegiatan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(255) NOT NULL,
  jenis_kegiatan_id INT NOT NULL,
  tanggal DATE NOT NULL,
  lokasi VARCHAR(255),
  status ENUM('draft', 'berjalan', 'selesai', 'dibatalkan') DEFAULT 'draft',
  poster VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (jenis_kegiatan_id) REFERENCES jenis_kegiatan(id) ON DELETE RESTRICT
);

CREATE TABLE peserta (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kegiatan_id INT NOT NULL,
  nama VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  no_hp VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (kegiatan_id) REFERENCES kegiatan(id) ON DELETE CASCADE
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'operator', 'viewer') NOT NULL,
  reset_token VARCHAR(255),
  reset_token_expired_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO jenis_kegiatan (nama_jenis) VALUES 
('Seminar'), ('Workshop'), ('Lomba'), ('Pelatihan'), ('Pengabdian Masyarakat');

INSERT INTO kegiatan (judul, jenis_kegiatan_id, tanggal, lokasi, status) VALUES 
('Seminar Teknologi AI', 1, '2026-08-10', 'Auditorium Utama', 'draft'),
('Workshop Pemrograman Web Dinamis', 2, '2026-08-15', 'Lab Komputer 1', 'berjalan'),
('Lomba Desain UI/UX', 3, '2026-09-01', 'Gedung A', 'berjalan'),
('Pelatihan Public Speaking', 4, '2026-09-10', 'Ruang Serbaguna', 'draft'),
('Pengabdian Masyarakat: Literasi Digital', 5, '2026-09-20', 'Desa Sukamaju', 'selesai');

INSERT INTO peserta (kegiatan_id, nama, email, no_hp) VALUES 
(1, 'Budi Santoso', 'budi@example.com', '081234567890'),
(1, 'Siti Aminah', 'siti@example.com', '081234567891'),
(2, 'Andi Hidayat', 'andi@example.com', '081234567892'),
(2, 'Rina Permata', 'rina@example.com', '081234567893'),
(3, 'Dodi Pratama', 'dodi@example.com', '081234567894');

-- Password for demo accounts is 'password123'
INSERT INTO users (nama, email, password, role) VALUES 
('Admin User', 'admin@demo.com', '$2b$10$hEcGp/ieNMS7wB5vjrqGFOCLDLFCciW1BscZtDanveY4g6AZkBjgK', 'admin'),
('Operator User', 'operator@demo.com', '$2b$10$hEcGp/ieNMS7wB5vjrqGFOCLDLFCciW1BscZtDanveY4g6AZkBjgK', 'operator'),
('Viewer User', 'viewer@demo.com', '$2b$10$hEcGp/ieNMS7wB5vjrqGFOCLDLFCciW1BscZtDanveY4g6AZkBjgK', 'viewer');
