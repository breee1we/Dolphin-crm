
<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';

// Make sure the user is logged in
require_login();

try {
    $stmt = $pdo->query("
        SELECT
            id,
            CONCAT(firstname, ' ', lastname) AS name
        FROM users
        ORDER BY firstname ASC, lastname ASC
    ");

    $users = $stmt->fetchAll();

    json_response(true, 'Users retrieved successfully.', $users);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(false, 'Unable to retrieve users.');
}
