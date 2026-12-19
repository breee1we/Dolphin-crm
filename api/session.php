<?php
require_once __DIR__ . '/../includes/auth.php';

if (!isset($_SESSION['user_id'])) {
    json_response(true, 'Not logged in.', ['logged_in' => false]);
}

json_response(true, 'Logged in.', [
    'logged_in' => true,
    'id'   => $_SESSION['user_id'],
    'name' => $_SESSION['name'],
    'role' => $_SESSION['role']
]);
