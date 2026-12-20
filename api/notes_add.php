<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/helpers.php';

require_login();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    json_response(false, 'Invalid request method.');
}

$contact_id = isset($_POST['contact_id']) ? (int)$_POST['contact_id'] : 0;
$comment = isset($_POST['comment']) ? clean($_POST['comment']) : '';

$errors = [];
if ($contact_id <= 0) $errors[] = 'Invalid contact id.';
if ($comment === '') $errors[] = 'Note cannot be empty.';

if ($errors) {
    http_response_code(422);
    json_response(false, 'Please fix the errors.', null, $errors);
}

$me = $_SESSION['user_id'];

try {
    $check = $pdo->prepare("SELECT id FROM contacts WHERE id = :id");
    $check->execute(['id' => $contact_id]);
    if (!$check->fetch()) {
        http_response_code(404);
        json_response(false, 'Contact not found.');
    }

    $stmt = $pdo->prepare("INSERT INTO notes (contact_id, comment, created_by, created_at)
                           VALUES (:contact_id, :comment, :created_by, NOW())");
    $stmt->execute([
        'contact_id' => $contact_id,
        'comment' => $comment,
        'created_by' => $me
    ]);

    $pdo->prepare("UPDATE contacts SET updated_at = NOW() WHERE id = :id")
        ->execute(['id' => $contact_id]);

    $nameStmt = $pdo->prepare("SELECT CONCAT(firstname, ' ', lastname) FROM users WHERE id = :id");
    $nameStmt->execute(['id' => $me]);
    $author = $nameStmt->fetchColumn();

    $note = [
        'id' => (int)$pdo->lastInsertId(),
        'comment' => $comment,
        'author_name' => $author,
        'created_at' => date('Y-m-d H:i:s')
    ];

    json_response(true, 'Note added.', $note);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(false, 'Unable to add note.');
}