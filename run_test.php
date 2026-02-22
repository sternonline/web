<?php
require_once 'auth/jwt_helper.php';
// Create token for user 1
$token = JWTHelper::createToken(['id' => 1, 'role_id' => 4, 'username' => '1001']);
echo "Generated Token: " . $token . "\n";

// Execute API request locally
$ch = curl_init('http://localhost/web/auth/permissions.php');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['token' => $token]));
curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));

$response = curl_exec($ch);
curl_close($ch);

echo "API Response:\n";
echo $response;
?>
