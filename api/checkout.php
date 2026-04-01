<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

include 'db_config.php';

$data = json_decode(file_get_contents("php://input"));

if (!$data || empty($data->cart)) {
    echo json_encode(["status" => "error", "message" => "Keranjang kosong!"]);
    exit;
}

$user_id = $data->user_id;
$total_harga = $data->total_harga;
$cart = $data->cart; // Ini adalah array barang yang dibeli

// 1. CEK SALDO USER
$user_query = mysqli_query($conn, "SELECT saldo FROM users WHERE id = '$user_id'");
$user = mysqli_fetch_assoc($user_query);

if (!$user || $user['saldo'] < $total_harga) {
    echo json_encode(["status" => "error", "message" => "Saldo tidak cukup atau User tidak ditemukan!"]);
    exit;
}

// 2. MULAI TRANSAKSI (Agar kalau satu gagal, semua batal/Rollback)
mysqli_begin_transaction($conn);

try {
    // A. Kurangi Saldo User
    $update_saldo = mysqli_query($conn, "UPDATE users SET saldo = saldo - $total_harga WHERE id = '$user_id'");
    if (!$update_saldo) throw new Exception("Gagal update saldo");

    // B. Kurangi Stok per Produk (Looping Cart)
    foreach ($cart as $item) {
        $product_id = $item->id;
        $qty_beli = $item->qty;

        // Cek stok dulu sebelum dikurangi
        $prod_query = mysqli_query($conn, "SELECT stok FROM products WHERE id = '$product_id'");
        $prod = mysqli_fetch_assoc($prod_query);

        if ($prod['stok'] < $qty_beli) {
            throw new Exception("Stok untuk " . $item->nama_sparepart . " tidak mencukupi!");
        }

        // Jalankan Update Stok
        $update_stok = mysqli_query($conn, "UPDATE products SET stok = stok - $qty_beli WHERE id = '$product_id'");
        if (!$update_stok) throw new Exception("Gagal update stok produk ID: $product_id");
    }

    // Kalau semua lancar, simpan permanen
    mysqli_commit($conn);
    echo json_encode(["status" => "success", "message" => "Checkout Berhasil! Saldo & Stok berkurang."]);

} catch (Exception $e) {
    // Kalau ada yang error (misal stok tiba-tiba habis), batalin semua perubahan
    mysqli_rollback($conn);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>