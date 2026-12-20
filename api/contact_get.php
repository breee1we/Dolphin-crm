<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/helpers.php';

require_login();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    json_response(false, 'Invalid request method.');
}

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($id <= 0) {
    http_response_code(400);
    json_response(false, 'Invalid contact id.');
}

try {
    $sql = "SELECT c.id, c.title, c.firstname, c.lastname, c.email, c.telephone,
                   c.company, c.type, c.assigned_to, c.created_by, c.created_at, c.updated_at,
                   CONCAT(creator.firstname, ' ', creator.lastname) AS created_by_name,
                   CONCAT(assignee.firstname, ' ', assignee.lastname) AS assigned_to_name
            FROM contacts c
            LEFT JOIN users creator ON c.created_by = creator.id
            LEFT JOIN users assignee ON c.assigned_to = assignee.id
            WHERE c.id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['id' => $id]);
    $contact = $stmt->fetch();

    if (!$contact) {
        http_response_code(404);
        json_response(false, 'Contact not found.');
    }

    $noteSql = "SELECT n.id, n.comment, n.created_at,
                       CONCAT(u.firstname, ' ', u.lastname) AS author_name
                FROM notes n
                LEFT JOIN users u ON n.created_by = u.id
                WHERE n.contact_id = :id
                ORDER BY n.created_at DESC";
    $noteStmt = $pdo->prepare($noteSql);
    $noteStmt->execute(['id' => $id]);
    $notes = $noteStmt->fetchAll();

    json_response(true, 'Contact retrieved successfully.', [
        'contact' => $contact,
        'notes' => $notes
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(false, 'Unable to retrieve contact.');
}