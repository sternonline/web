<?php
// web/auth/login.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once '../config/database.php';
require_once 'jwt_helper.php';

// Instantiate DB
$database = new Database();
$db = $database->getConnection();

if (!$db) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection failed"]);
    exit;
}

// Get raw posted data
$data = json_decode(file_get_contents("php://input"));

if (!empty($data->username) && !empty($data->password)) {
    
    // Prepare query (prevent SQL injection)
    // We only allow active users (is_active = 1)
    $query = "SELECT id, username, password, full_name, email, role_id, avatar_url, is_active FROM users WHERE username = :username AND is_active = 1 LIMIT 1";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':username', $data->username);
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Verify password
        // The password in DB should be hashed using password_hash()
        if (password_verify($data->password, $row['password'])) {
            
            // Password is correct! Create user object
            $user_data = [
                "id" => $row['id'],
                "username" => $row['username'],
                "name" => $row['full_name'], // map full_name to name for frontend
                "email" => $row['email'],
                "role_id" => $row['role_id'],
                "avatar_url" => $row['avatar_url']
            ];
            
            // Create JWT Token
            $token = JWTHelper::createToken($user_data, 86400); // 1 day expiration
            
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "message" => "Login successful",
                "token" => $token,
                "user" => $user_data
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["status" => "error", "message" => "Invalid password"]);
        }
    } else {
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Invalid username or account is disabled"]);
    }

} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Incomplete login data"]);
}
?>
