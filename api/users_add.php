
<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';

// Only administrators can add users
require_admin();

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    json_response(false, 'Invalid request method.');
}

// Collect form information
$firstname = clean($_POST['firstname'] ?? '');
$lastname  = clean($_POST['lastname'] ?? '');
$email     = clean($_POST['email'] ?? '');
$password  = $_POST['password'] ?? '';
$role      = clean($_POST['role'] ?? '');

// Store validation errors
$errors = [];

// Check required fields
if ($firstname === '') {
    $errors['firstname'] = 'First name is required.';
}

if ($lastname === '') {
    $errors['lastname'] = 'Last name is required.';
}

if ($email === '') {
    $errors['email'] = 'Email is required.';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Enter a valid email address.';
}

if ($password === '') {
    $errors['password'] = 'Password is required.';
} elseif (
    strlen($password) < 8 ||
    !preg_match('/[A-Z]/', $password) ||
    !preg_match('/[a-z]/', $password) ||
    !preg_match('/[0-9]/', $password)
) {
    $errors['password'] =
        'Password must contain at least 8 characters, one uppercase letter, one lowercase letter and one number.';
}

if (!in_array($role, ['Admin', 'Member'], true)) {
    $errors['role'] = 'Select a valid role.';
}

// Check for duplicate email
if (!isset($errors['email']) && $email !== '') {
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email');
    $stmt->execute([':email' => $email]);

    if ($stmt->fetch()) {
        $errors['email'] = 'This email address is already registered.';
    }
}

// Return validation errors
if (!empty($errors)) {
    http_response_code(422);
    json_response(false, 'Please correct the errors.', null, $errors);
}

// Hash the password
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

// Insert the new user
try {
    $stmt = $pdo->prepare("
        INSERT INTO users (firstname, lastname, email, password, role)
        VALUES (:firstname, :lastname, :email, :password, :role)
    ");

    $stmt->execute([
        ':firstname' => $firstname,
        ':lastname' => $lastname,
        ':email' => $email,
        ':password' => $hashedPassword,
        ':role' => $role
    ]);

    json_response(true, 'User added successfully.');

} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        http_response_code(409);
        json_response(false, 'This email address is already registered.');
    }

    http_response_code(500);
    json_response(false, 'Unable to add user.');
}
