<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
require_once __DIR__ . '/helpers.php';

function require_login() {
    if (!isset($_SESSION['user_id'])) {
        http_response_code(401);
        json_response(false, 'You must be logged in.');

    }

}

function require_admin() {
    require_login();
    if (($_SESSION['role'] ?? '') !== 'admin') {
        http_response_code(403);
        json_response(false, 'You do not have permission to access this resource.');
    }
}