-- phpMyAdmin SQL Dump
-- Host: localhost
-- Waktu pembuatan: 28 Jun 2026
-- Versi server: (Tergantung server Laragon Anda)
-- Versi PHP: (Tergantung server Laragon Anda)

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

--
-- Database: `db_toko`
--
CREATE DATABASE IF NOT EXISTS `db_toko` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `db_toko`;

-- --------------------------------------------------------

--
-- Struktur dari tabel `barang`
--

DROP TABLE IF EXISTS `barang`;

CREATE TABLE `barang` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `price` int(11) NOT NULL,
  `image` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data (Opsional) untuk tabel `barang`
--

INSERT INTO `barang` (`name`, `price`, `image`) VALUES
('Lipstik Matte', 50000, NULL),
('Foundation Cair', 120000, NULL),
('Bedak Tabur', 75000, NULL),
('Mascara Waterproof', 65000, NULL),
('Eyeliner Hitam', 45000, NULL),
('Blush On Peach', 55000, NULL),
('Beauty Blender', 25000, NULL),
('Eyeshadow Palette', 150000, NULL);

COMMIT;
