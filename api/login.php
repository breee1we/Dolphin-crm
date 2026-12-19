<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(false, 'Invalid request method.');
}

$email = clean($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($email === '' || $password === '') {
    json_response(false, 'Invalid email or password.');
}

$stmt = $pdo->prepare('SELECT id, firstname, lastname, password, role FROM users WHERE email = :email');
$stmt->execute([':email' => $email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    json_response(false, 'Invalid email or password.');
}

session_regenerate_id(true);
$_SESSION['user_id'] = $user['id'];
$_SESSION['name'] = $user['firstname'] . ' ' . $user['lastname'];
$_SESSION['role'] = $user['role'];

json_response(true, 'Login successful.', [
    'id'   => $user['id'],
    'name' => $_SESSION['name'],
    'role' => $user['role']
]);
