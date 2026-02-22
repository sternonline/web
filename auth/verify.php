<?php
// web/auth/verify.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once 'jwt_helper.php';

// Get raw posted data
$data = json_decode(file_get_contents("php://input"));

if (!empty($data->token)) {
    // Verify the token using our helper class (does not require DB connection)
    $payload = JWTHelper::verifyToken($data->token);
    
    if ($payload !== false) {
        // Token is valid and not expired
        http_response_code(200);
        
        // Return fresh user info extracted from the token payload
        echo json_encode([
            "status" => "success",
            "message" => "Token is valid",
            "user" => [
                "id" => $payload['id'] ?? null,
                "username" => $payload['username'] ?? null,
                "name" => $payload['name'] ?? null,
                "email" => $payload['email'] ?? null,
                "role_id" => $payload['role_id'] ?? null,
                "avatar_url" => $payload['avatar_url'] ?? null
            ]
        ]);
    } else {
        // Token is invalid or expired
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Token is invalid or expired"]);
    }
} else {
    // No token provided
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Token is required for verification"]);
}
?>
