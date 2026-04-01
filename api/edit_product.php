<?php
include 'db_config.php';

$id = $_POST['id'];
$nama = mysqli_real_escape_string($conn, $_POST['nama_sparepart']);
$deskripsi = mysqli_real_escape_string($conn, $_POST['deskripsi']);
$harga = $_POST['harga'];
$stok = $_POST['stok'];

// Cek apakah ada upload gambar baru
if (isset($_FILES['gambar']) && $_FILES['gambar']['error'] === UPLOAD_ERR_OK) {
    $target = "uploads/" . time() . "_" . $_FILES['gambar']['name'];
    move_uploaded_file($_FILES['gambar']['tmp_name'], $target);
    
    // Update dengan gambar baru
    $sql = "UPDATE products SET nama_sparepart='$nama', deskripsi='$deskripsi', harga='$harga', stok='$stok', gambar='$target' WHERE id=$id";
} else {
    // Update tanpa ganti gambar
    $sql = "UPDATE products SET nama_sparepart='$nama', deskripsi='$deskripsi', harga='$harga', stok='$stok' WHERE id=$id";
}

if (mysqli_query($conn, $sql)) {
    echo json_encode(["status" => "success", "message" => "Update Berhasil!"]);
} else {
    echo json_encode(["status" => "error", "message" => mysqli_error($conn)]);
}
?>