<?php
include 'db_config.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->nama) && !empty($data->email) && !empty($data->password)) {
    $nama = mysqli_real_escape_string($conn, $data->nama);
    $email = mysqli_real_escape_string($conn, $data->email);
    $password = password_hash($data->password, PASSWORD_BCRYPT);

    $sql = "INSERT INTO users (nama, email, password, role) VALUES ('$nama', '$email', '$password', 'customer')";

    if (mysqli_query($conn, $sql)) {
        echo json_encode(["status" => "success", "message" => "Account Created Successfully"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Email already exists"]);
    }
}
?>