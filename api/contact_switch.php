<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/helpers.php';

require_login();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    json_response(false, 'Invalid request method.');
}

$id = isset($_POST['id']) ? (int)$_POST['id'] : 0;
if ($id <= 0) {
    http_response_code(400);
    json_response(false, 'Invalid contact id.');
}

try {
    $stmt = $pdo->prepare("SELECT type FROM contacts WHERE id = :id");
    $stmt->execute(['id' => $id]);
    $current = $stmt->fetchColumn();

    if ($current === false) {
        http_response_code(404);
        json_response(false, 'Contact not found.');
    }

    $newType = ($current === 'Sales Lead') ? 'Support' : 'Sales Lead';

    $update = $pdo->prepare("UPDATE contacts
                             SET type = :type, updated_at = NOW()
                             WHERE id = :id");
    $update->execute(['type' => $newType, 'id' => $id]);

    json_response(true, 'Contact type updated.', ['type' => $newType]);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(false, 'Unable to update contact type.');
}