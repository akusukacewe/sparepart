<?php
// Header wajib supaya React nggak kena blokir browser
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

// Aktifkan laporan error untuk debug (matikan jika sudah produksi/online)
error_reporting(E_ALL);
ini_set('display_errors', 1);

$conn = new mysqli("localhost", "root", "", "jualsparepart");

if ($conn->connect_error) {
    echo json_encode(["status" => "error", "message" => "Koneksi database gagal"]);
    exit;
}

if (isset($_GET['id'])) {
    $id = intval($_GET['id']); 
    
    // Gunakan prepared statement agar lebih aman dari SQL Injection
    $stmt = $conn->prepare("SELECT id, nama, email, role, saldo FROM users WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result && $result->num_rows > 0) {
        $user = $result->fetch_assoc();
        
        // Pastikan saldo tidak null, jika null beri 0
        $user['saldo'] = $user['saldo'] !== null ? (float)$user['saldo'] : 0.0;
        
        echo json_encode($user);
    } else {
        // Berikan HTTP status 404 jika user tidak ada
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "User ID $id tidak ditemukan di database"]);
    }
    $stmt->close();
} else {
    // Berikan HTTP status 400 jika ID tidak dikirim
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Parameter ID harus dikirim"]);
}

$conn->close();
?>