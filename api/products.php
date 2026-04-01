<?php
include 'db_config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    // Ambil semua produk
    $result = mysqli_query($conn, "SELECT * FROM products ORDER BY id DESC");
    $products = mysqli_fetch_all($result, MYSQLI_ASSOC);
    echo json_encode($products);

} elseif ($method == 'DELETE') {
    // Hapus produk
    $id = $_GET['id'];
    if (mysqli_query($conn, "DELETE FROM products WHERE id = $id")) {
        echo json_encode(["status" => "success", "message" => "Product Deleted"]);
    }
}
?>