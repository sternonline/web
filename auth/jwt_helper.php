<?php
// web/auth/jwt_helper.php

/**
 * A simple JWT Helper class for generating and verifying tokens
 * without requiring external libraries.
 */
class JWTHelper {
    // A secret key used to sign the tokens. 
    // In production, keep this very secure and complex.
    private static $secret_key = 'MS_Antigravity_Secret_Key_2026!@#$';

    /**
     * Create a new JWT token
     */
    public static function createToken($payload_data, $expiry_seconds = 86400) {
        // 1. Header
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));

        // 2. Payload
        $payload_data['iat'] = time(); // Issued at
        $payload_data['exp'] = time() + $expiry_seconds; // Expiration time
        $payload = json_encode($payload_data);
        $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));

        // 3. Signature
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, self::$secret_key, true);
        $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

        return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
    }

    /**
     * Verify a JWT token
     * @return array|false Returns the payload if valid, false if invalid or expired
     */
    public static function verifyToken($jwt) {
        $tokenParts = explode('.', $jwt);
        if (count($tokenParts) != 3) {
            return false;
        }

        $header = base64_decode(str_replace(['-', '_'], ['+', '/'], $tokenParts[0]));
        $payload = base64_decode(str_replace(['-', '_'], ['+', '/'], $tokenParts[1]));
        $signature_provided = $tokenParts[2];

        // Re-build the signature
        $base64UrlHeader = $tokenParts[0];
        $base64UrlPayload = $tokenParts[1];
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, self::$secret_key, true);
        $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

        // Verify signature matches
        if ($base64UrlSignature !== $signature_provided) {
            return false;
        }

        // Verify expiration
        $payload_data = json_decode($payload, true);
        if (isset($payload_data['exp']) && $payload_data['exp'] < time()) {
            return false; // Token expired
        }

        return $payload_data;
    }
}
?>
