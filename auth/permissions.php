<?php
// web/auth/permissions.php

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

// 1. Authenticate Request via JWT Token
$headers = getallheaders();
$authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : '';

// Also check POST body in case header is not sent
$data = json_decode(file_get_contents("php://input"));
$token = !empty($authHeader) ? str_replace('Bearer ', '', $authHeader) : ($data->token ?? '');

if (empty($token)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Token is required for authorization"]);
    exit;
}

$payload = JWTHelper::verifyToken($token);

if ($payload === false || !isset($payload['role_id'])) {
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Token is invalid or expired"]);
    exit;
}

$role_id = $payload['role_id'];

$user_id = $payload['id'] ?? 0;

// Fallback for older JWT tokens that might not have 'id' embedded yet
if ($user_id === 0 && !empty($payload['username'])) {
    $stmt_user = $db->prepare("SELECT id FROM users WHERE username = :username LIMIT 1");
    $stmt_user->bindParam(':username', $payload['username']);
    $stmt_user->execute();
    if ($stmt_user->rowCount() > 0) {
        $u_row = $stmt_user->fetch(PDO::FETCH_ASSOC);
        $user_id = (int)$u_row['id'];
    }
}
// 2. Fetch User Permissions & Menus linked to Role
try {
    // 2.1 Fetch assigned branches
    if ($role_id == 4) {
        // Super admin gets all active branches
        $branch_query = "
            SELECT 
                b.id AS branch_id, 
                1 AS is_default, 
                'all' AS access_level, 
                b.name_local, 
                b.name_global, 
                b.code_local, 
                bus.id AS business_id, 
                bus.database_name,
                bus.name_local AS business_name_local,
                bus.name_global AS business_name_global
            FROM branches b
            JOIN businesses bus ON b.business_id = bus.id
            WHERE b.is_active = 1
              AND bus.is_active = 1
        ";
        $stmt_branches = $db->prepare($branch_query);
    } else {
        // Normal user gets only assigned branches
        $branch_query = "
            SELECT 
                uba.branch_id, 
                uba.is_default, 
                uba.access_level, 
                b.name_local, 
                b.name_global, 
                b.code_local, 
                bus.id AS business_id, 
                bus.database_name,
                bus.name_local AS business_name_local,
                bus.name_global AS business_name_global
            FROM user_branch_access uba
            JOIN branches b ON uba.branch_id = b.id
            JOIN businesses bus ON b.business_id = bus.id
            WHERE uba.user_id = :user_id 
              AND b.is_active = 1
              AND bus.is_active = 1
        ";
        $stmt_branches = $db->prepare($branch_query);
        $stmt_branches->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    }
    
    $stmt_branches->execute();
    
    $branches = [];
    while ($brow = $stmt_branches->fetch(PDO::FETCH_ASSOC)) {
        $branches[] = [
            "branch_id" => (int)$brow['branch_id'],
            "name_local" => $brow['name_local'],
            "name_global" => $brow['name_global'],
            "code_local" => $brow['code_local'],
            "business_id" => (int)$brow['business_id'],
            "database_name" => $brow['database_name'],
            "business_name_local" => $brow['business_name_local'],
            "business_name_global" => $brow['business_name_global'],
            "is_default" => (bool)$brow['is_default'],
            "access_level" => $brow['access_level']
        ];
    }

    // 2.2 Fetch Global Role Permissions
    // We join roles, role_permissions, and pages.
    // We only fetch pages where is_active = 1, can_view = 1, and the role is active.
    $query = "
        SELECT 
            p.id AS page_id,
            p.key_name,
            p.url,
            p.icon,
            p.i18n_key,
            p.parent_id,
            p.sort_order,
            p.is_menu,
            rp.can_view,
            rp.can_create,
            rp.can_edit,
            rp.can_delete
        FROM roles r
        JOIN role_permissions rp ON r.id = rp.role_id
        JOIN pages p ON rp.page_id = p.id
        WHERE r.id = :role_id
          AND r.is_active = 1
          AND rp.can_view = 1
          AND p.is_active = 1
        ORDER BY p.parent_id ASC, p.sort_order ASC
    ";

    $stmt = $db->prepare($query);
    $stmt->bindParam(':role_id', $role_id, PDO::PARAM_INT);
    $stmt->execute();

    $menus = [];
    $permissions_map = [];

    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        
        // Map abilities for logical consumption
        $abilities = [
            "view" => (bool)$row['can_view'],
            "create" => (bool)$row['can_create'],
            "edit" => (bool)$row['can_edit'],
            "delete" => (bool)$row['can_delete']
        ];
        
        // Add to map dictionary for fast lookup by key_name (e.g. `$ms.user.permissions['customers'].edit`)
        $permissions_map[$row['key_name']] = $abilities;

        // If it's a menu item, structure it into the menu hierarchy
        if ($row['is_menu']) {
            $menu_item = [
                "id" => $row['page_id'],
                "key" => $row['key_name'],
                "url" => ltrim($row['url'], '/'), // ensure relative paths
                "icon" => $row['icon'],
                "i18n" => $row['i18n_key'],
                "parent_id" => $row['parent_id'],
                "children" => []
            ];

            // If it's a top-level item (no parent)
            if (empty($row['parent_id'])) {
                $menus[$row['page_id']] = $menu_item;
            } else {
                // If it's a child, append it to its parent's 'children' array
                // (Assumes parent IDs appear first in sorting, which we handled via ORDER BY p.parent_id ASC)
                $parent = $row['parent_id'];
                if (isset($menus[$parent])) {
                    $menus[$parent]['children'][] = $menu_item;
                }
            }
        }
    }

    // Convert associative menu array to sequential list for easier iteration in JS
    $sequential_menus = array_values($menus);

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "role_id" => $role_id,
        "branches" => $branches,
        "permissions" => $permissions_map,
        "menu" => $sequential_menus
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database query failed: " . $e->getMessage()]);
}
?>
