<?php
// Wajib ada header ini supaya React nggak diblokir browser
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

include 'db_config.php';

// Tangani request OPTIONS (Preflight) dari Axios
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->email) && !empty($data->password)) {
    $email = mysqli_real_escape_string($conn, $data->email);
    $password = $data->password;

    // Pastikan query mengambil semua kolom termasuk saldo
    $sql = "SELECT id, nama, email, password, role, saldo FROM users WHERE email = '$email'";
    $result = mysqli_query($conn, $sql);
    
    if ($result) {
        $user = mysqli_fetch_assoc($result);

        if ($user && password_verify($password, $user['password'])) {
            // Hapus password sebelum dikirim ke frontend demi keamanan
            unset($user['password']);
            
            // Paksa saldo jadi float/angka agar React tidak bingung membaca string
            $user['saldo'] = isset($user['saldo']) ? (float)$user['saldo'] : 0;

            echo json_encode([
                "status" => "success",
                "message" => "Login Berhasil",
                "user" => $user
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["status" => "error", "message" => "Email atau Password Salah"]);
        }
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Database Error"]);
    }
} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Email dan Password harus diisi"]);
}
?>