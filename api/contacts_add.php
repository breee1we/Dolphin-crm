<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';

require_login();

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    json_response(false, 'Invalid request method.');
}

// Retrieve and sanitize inputs
$title = clean($_POST['title'] ?? '');
$firstname = clean($_POST['firstname'] ?? '');
$lastname = clean($_POST['lastname'] ?? '');
$email = clean($_POST['email'] ?? '');
$telephone = clean($_POST['telephone'] ?? '');
$company = clean($_POST['company'] ?? '');
$type = clean($_POST['type'] ?? '');
$assigned_to = filter_var(
    $_POST['assigned_to'] ?? '',
    FILTER_VALIDATE_INT
);

$errors = [];

// Validate inputs
if (!in_array($title, ['Mr', 'Mrs', 'Ms', 'Dr', 'Prof'], true)) {
    $errors[] = 'Please select a valid title.';
}

if ($firstname === '') {
    $errors[] = 'First name is required.';
}

if ($lastname === '') {
    $errors[] = 'Last name is required.';
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Please enter a valid email address.';
}

if (!preg_match('/^[0-9+() -]+$/', $telephone)
    || !preg_match('/[0-9]/', $telephone)) {
    $errors[] = 'Please enter a valid telephone number.';
}

if ($company === '') {
    $errors[] = 'Company is required.';
}

if (!in_array($type, ['Sales Lead', 'Support'], true)) {
    $errors[] = 'Please select a valid contact type.';
}

try {
    // Verify that the assigned user exists
    if (!$assigned_to || $assigned_to < 1) {
        $errors[] = 'Please select a valid user.';
    } else {
        $stmt = $pdo->prepare(
            "SELECT id FROM users WHERE id = :id"
        );
        $stmt->execute(['id' => $assigned_to]);

        if (!$stmt->fetch()) {
            $errors[] = 'The selected user does not exist.';
        }
    }

    // Return validation errors
    if (!empty($errors)) {
        http_response_code(400);
        json_response(false, 'Please correct the errors.', null, $errors);
    }

    // Save the new contact
    $sql = "INSERT INTO contacts (
                title, firstname, lastname, email,
                telephone, company, type, assigned_to,
                created_by, created_at, updated_at
            ) VALUES (
                :title, :firstname, :lastname, :email,
                :telephone, :company, :type, :assigned_to,
                :created_by, NOW(), NOW()
            )";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        'title' => $title,
        'firstname' => $firstname,
        'lastname' => $lastname,
        'email' => $email,
        'telephone' => $telephone,
        'company' => $company,
        'type' => $type,
        'assigned_to' => $assigned_to,
        'created_by' => $_SESSION['user_id']
    ]);

    json_response(true, 'Contact added successfully.', [
        'id' => $pdo->lastInsertId()
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(false, 'Unable to add contact.');
}
