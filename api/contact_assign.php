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

$me = $_SESSION['user_id'];

try {
    $check = $pdo->prepare("SELECT id FROM contacts WHERE id = :id");
    $check->execute(['id' => $id]);
    if (!$check->fetch()) {
        http_response_code(404);
        json_response(false, 'Contact not found.');
    }

    $stmt = $pdo->prepare("UPDATE contacts
                           SET assigned_to = :me, updated_at = NOW()
                           WHERE id = :id");
    $stmt->execute(['me' => $me, 'id' => $id]);

    $nameStmt = $pdo->prepare("SELECT CONCAT(firstname, ' ', lastname) AS name FROM users WHERE id = :id");
    $nameStmt->execute(['id' => $me]);
    $name = $nameStmt->fetchColumn();

    json_response(true, 'Contact assigned to you.', ['assigned_to_name' => $name]);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(false, 'Unable to assign contact.');
}