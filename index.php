<?php
include "connection.php";

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $email = $_POST['email'];
    $password = $_POST['password'];

    $sql = "SELECT * FROM admin WHERE email = ?";
    $input = [$email];
    $result = sqlsrv_query($conn, $sql, $input);

    if ($result === false) {
        echo json_encode([
            'success' => false, 
            'message' => 'Database query failed.'
        ]);
        exit;
    }

    $success = sqlsrv_fetch_array($result, SQLSRV_FETCH_ASSOC);

    if ($success) {
        if ($password === $success['password']) {
            echo json_encode(['success' => true, 'message' => 'Login successful']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Invalid email or password']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid email or password']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}
?>