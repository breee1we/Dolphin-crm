<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';

// Only logged-in users can view contacts
require_login();

// Only accept GET requests
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    json_response(false, 'Invalid request method.');
}

// Get the selected filter
$filter = $_GET['filter'] ?? 'all';

try {
    $sql = "SELECT id, title, firstname, lastname,
                   email, company, type
            FROM contacts";

    $params = [];

    // Apply the selected filter
    switch ($filter) {
        case 'sales':
            $sql .= " WHERE type = :type";
            $params['type'] = 'Sales Lead';
            break;

        case 'support':
            $sql .= " WHERE type = :type";
            $params['type'] = 'Support';
            break;

        case 'mine':
            $sql .= " WHERE assigned_to = :me";
            $params['me'] = $_SESSION['user_id'];
            break;

        default:
            // Display all contacts
            break;
    }

    $sql .= " ORDER BY created_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    $contacts = $stmt->fetchAll();

    json_response(true, 'Contacts retrieved successfully.', $contacts);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(false, 'Unable to retrieve contacts.');
}
