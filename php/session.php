<?php
require_once __DIR__ . '/config.php';

$user = current_user();

if (!$user) {
    json_response(['loggedIn' => false]);
}

json_response([
    'loggedIn' => true,
    'user' => public_user($user)
]);
