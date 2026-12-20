
<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';

// Only administrators can view the users list
require_admin();

// Only accept GET requests
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    json_response(false, 'Invalid request method.');
}

try {
    $stmt = $pdo->query("
        SELECT
            id,
            firstname,
            lastname,
            email,
            role,
            created_at
        FROM users
        ORDER BY created_at DESC
    ");

    $users = $stmt->fetchAll();

    json_response(true, 'Users retrieved successfully.', $users);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(false, 'Unable to retrieve users.');
}

