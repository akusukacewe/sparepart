<?php
// Pastikan header CORS ada supaya React bisa akses
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Content-Type: application/json");

include 'db_config.php';

// 1. Cek atau buat folder uploads di lokasi script ini
$uploadDir = 'uploads/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

// 2. Ambil data dengan proteksi SQL Injection
$nama = isset($_POST['nama_sparepart']) ? mysqli_real_escape_string($conn, $_POST['nama_sparepart']) : '';
$deskripsi = isset($_POST['deskripsi']) ? mysqli_real_escape_string($conn, $_POST['deskripsi']) : '';
$harga = isset($_POST['harga']) ? (float)$_POST['harga'] : 0;
$stok = isset($_POST['stok']) ? (int)$_POST['stok'] : 0;

// 3. Validasi File
if (isset($_FILES['gambar']) && $_FILES['gambar']['error'] === UPLOAD_ERR_OK) {
    $fileTmpPath = $_FILES['gambar']['tmp_name'];
    $fileName = $_FILES['gambar']['name'];
    
    // Gunakan uniqid atau time agar nama file tidak bentrok
    $fileExtension = pathinfo($fileName, PATHINFO_EXTENSION);
    $newFileName = time() . '_' . bin2hex(random_bytes(4)) . '.' . $fileExtension;
    $dest_path = $uploadDir . $newFileName;

    // 4. Proses Pindah File
    if (move_uploaded_file($fileTmpPath, $dest_path)) {
        // Path yang disimpan di DB cukup 'uploads/namafile.jpg'
        $db_path = $uploadDir . $newFileName;
        
        $sql = "INSERT INTO products (nama_sparepart, deskripsi, harga, stok, gambar) 
                VALUES ('$nama', '$deskripsi', '$harga', '$stok', '$db_path')";
        
        if (mysqli_query($conn, $sql)) {
            echo json_encode(["status" => "success", "message" => "Produk berhasil ditambahkan!"]);
        } else {
            // Jika gagal simpan DB, hapus file yang sudah terlanjur diupload
            unlink($dest_path);
            echo json_encode(["status" => "error", "message" => "Gagal simpan ke Database: " . mysqli_error($conn)]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Gagal memindahkan file ke folder uploads."]);
    }
} else {
    $errCode = isset($_FILES['gambar']) ? $_FILES['gambar']['error'] : 'No File';
    echo json_encode(["status" => "error", "message" => "Masalah pada file gambar (Error Code: $errCode)"]);
}
?>