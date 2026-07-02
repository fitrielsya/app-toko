<?php
session_start();
require_once 'koneksi.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

try {
    $stmt = $pdo->query("
        SELECT 
            name AS label_barang,
            SUM(price) AS nilai_barang
        FROM barang
        GROUP BY name
        ORDER BY nilai_barang DESC
    ");

    $labels = [];
    $values = [];

    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $labels[] = $row['label_barang'];
        $values[] = (int) $row['nilai_barang'];
    }

    echo json_encode([
        'status' => 'success',
        'labels' => $labels,
        'values' => $values
    ]);
    exit;

} catch (PDOException $e) {
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage(),
        'labels' => [],
        'values' => []
    ]);
    exit;
}
?>