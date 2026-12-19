<?php

function json_response($success, $message, $data = null, $errors = []) {
    header('Content-Type: application/json');
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data,
        'errors' => $errors
    ]);
    exit;
}

function clean ($s){
    return trim((string)$s);
}