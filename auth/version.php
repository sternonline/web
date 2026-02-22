<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection failed"]);
    exit;
}

$host = $_SERVER['HTTP_HOST'] ?? '';
$is_localhost = (strpos($host, 'localhost') !== false || strpos($host, '127.0.0.1') !== false);

try {
    // If it's localhost, we check for is_local = 1 first (latest ID).
    // If NOT localhost, we want is_active = 1 (active production version).
    
    if ($is_localhost) {
        $query = "SELECT folder_name, semantic_version, build_number, is_local, is_dev 
                  FROM system_versions 
                  WHERE is_local = 1 
                  ORDER BY id DESC LIMIT 1";
    } else {
        $query = "SELECT folder_name, semantic_version, build_number, is_local, is_dev 
                  FROM system_versions 
                  WHERE is_active = 1 
                  ORDER BY id DESC LIMIT 1";
    }

    $stmt = $db->prepare($query);
    $stmt->execute();

    // If localhost query finds nothing, fallback to the standard active production version
    if ($stmt->rowCount() == 0 && $is_localhost) {
        $query = "SELECT folder_name, semantic_version, build_number, is_local, is_dev 
                  FROM system_versions 
                  WHERE is_active = 1 
                  ORDER BY id DESC LIMIT 1";
        $stmt = $db->prepare($query);
        $stmt->execute();
    }

    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode([
            "status" => "success",
            "version" => [
                "folder" => $row['folder_name'],
                "semantic" => $row['semantic_version'],
                "build" => (int)$row['build_number'],
                "is_local" => (bool)$row['is_local'],
                "is_dev" => (bool)$row['is_dev']
            ]
        ]);
    } else {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "No active version found in database."]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database query failed: " . $e->getMessage()]);
}
?>
