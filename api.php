<?php
session_start();
require_once 'koneksi.php';

header('Content-Type: application/json');

// Jika tidak ada session, kembalikan error
if (!isset($_SESSION['user'])) {
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$action = $input['action'] ?? '';

try {
    if ($action === 'read') {
        $stmt = $pdo->query("SELECT * FROM barang ORDER BY id ASC");
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['status' => 'success', 'data' => $data]);
    } 
    elseif ($action === 'create') {
        $name = $input['name'] ?? '';
        $price = $input['price'] ?? 0;
        $image = $input['image'] ?? null;
        
        $stmt = $pdo->prepare("INSERT INTO barang (name, price, image) VALUES (?, ?, ?)");
        $stmt->execute([$name, $price, $image]);
        
        echo json_encode(['status' => 'success', 'id' => $pdo->lastInsertId()]);
    } 
    elseif ($action === 'update') {
        $id = $input['id'] ?? 0;
        $name = $input['name'] ?? '';
        $price = $input['price'] ?? 0;
        
        // If image is provided (not null), update it. Otherwise, keep old image.
        if (isset($input['image']) && $input['image'] !== null) {
            $stmt = $pdo->prepare("UPDATE barang SET name = ?, price = ?, image = ? WHERE id = ?");
            $stmt->execute([$name, $price, $input['image'], $id]);
        } else {
            $stmt = $pdo->prepare("UPDATE barang SET name = ?, price = ? WHERE id = ?");
            $stmt->execute([$name, $price, $id]);
        }
        
        echo json_encode(['status' => 'success']);
    } 
    elseif ($action === 'delete') {
        $id = $input['id'] ?? 0;
        
        $stmt = $pdo->prepare("DELETE FROM barang WHERE id = ?");
        $stmt->execute([$id]);
        
        echo json_encode(['status' => 'success']);
    } 
    else {
        echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
    }
} catch(PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>
