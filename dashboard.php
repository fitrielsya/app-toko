<?php
session_start();
require_once 'koneksi.php';

// Jika belum login, arahkan ke login.php
if (!isset($_SESSION['user'])) {
    header("Location: login.php");
    exit;
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard Barang - Inventory Management</title>

    <link rel="stylesheet" href="style.css">

    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

    <!-- Google Font -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">

    <!-- Chart.js CDN -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
    <div class="container">

        <!-- Header -->
        <header>
            <div class="logo-area">
                <div class="logo-icon">
                    <i class="fa-solid fa-box"></i>
                </div>
                <div class="logo-text">
                    <h1>Daftar Barang</h1>
                    <p>INVENTORY MANAGEMENT</p>
                </div>
            </div>

            <div class="header-actions">
                <span class="live-badge">
                    <span class="dot"></span> LIVE
                </span>

                <button class="logout-btn" onclick="window.location.href='logout.php'">
                    <i class="fa-solid fa-power-off"></i> Logout
                </button>
            </div>
        </header>

        <!-- Form Tambah/Edit Barang -->
        <section class="card form-section">
            <div class="card-header">
                <h2>
                    <span class="accent-bar"></span> Tambah / Edit Barang
                </h2>
            </div>

            <form id="itemForm">
                <div class="form-group">
                    <div class="input-wrapper">
                        <i class="fa-solid fa-pen"></i>
                        <input type="text" id="namaBarang" placeholder="Nama Barang" required>
                    </div>
                </div>

                <div class="form-group">
                    <div class="input-wrapper">
                        <i class="fa-solid fa-sack-dollar"></i>
                        <input type="number" id="hargaBarang" placeholder="Harga (Rp)" required>
                    </div>
                </div>

                <div class="form-group file-group">
                    <input type="file" id="gambarBarang" class="file-input" accept="image/*">
                </div>

                <button type="submit" class="btn-save">
                    <i class="fa-solid fa-floppy-disk"></i> Simpan
                </button>
            </form>
        </section>

        <!-- Visual Dashboard Chart.js -->
        <section class="card chart-section">
            <div class="card-header flex-between">
                <h2>
                    <span class="accent-bar"></span> Visual Dashboard Nilai Barang
                </h2>

                <div class="chart-control">
                    <label for="chartType">Tipe Grafik</label>
                    <select id="chartType">
                        <option value="bar">Bar</option>
                        <option value="pie">Pie</option>
                        <option value="doughnut">Doughnut</option>
                        <option value="line">Line</option>
                    </select>
                </div>
            </div>

            <div class="chart-wrapper">
                <canvas id="inventoryChart"></canvas>
            </div>

            <div class="chart-note">
                <p><b>Bar</b>: cocok untuk membandingkan harga barang secara langsung.</p>
                <p><b>Pie</b>: grafik lingkaran utuh untuk melihat kontribusi setiap barang terhadap total nilai gudang.</p>
                <p><b>Doughnut</b>: grafik donat yang mirip pie, tetapi lebih modern dan lega.</p>
                <p><b>Line</b>: grafik garis titik-ke-titik untuk melihat pola nilai antarbarang.</p>
            </div>
        </section>

        <!-- Tabel Daftar Barang -->
        <section class="card table-section">
            <div class="card-header flex-between">
                <h2>
                    <span class="accent-bar"></span> Daftar Produk
                </h2>

                <div class="search-wrapper">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" id="searchInput" placeholder="Cari barang...">
                </div>
            </div>

            <div class="table-container">
                <table id="dataTable">
                    <thead>
                        <tr>
                            <th>NO</th>
                            <th>GAMBAR</th>
                            <th>NAMA BARANG</th>
                            <th>HARGA</th>
                            <th>AKSI</th>
                        </tr>
                    </thead>

                    <tbody id="tableBody">
                        <!-- Data akan dimunculkan lewat script.js -->
                    </tbody>
                </table>
            </div>

            <div class="pagination-container">
                <button type="button" id="prevBtn" class="btn-page" onclick="changePage(-1)">Prev</button>
                <span id="pageInfo" class="page-info">Halaman 1 dari 1</span>
                <button type="button" id="nextBtn" class="btn-page" onclick="changePage(1)">Next</button>
            </div>
        </section>

    </div>

    <script src="script.js"></script>
</body>
</html>