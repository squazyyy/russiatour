<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'errors' => ['Неверный способ запроса.']]);
}

$login = trim($_POST['login'] ?? '');
$password = $_POST['password'] ?? '';
$user = find_user_by_login($login);

if (!$user || !password_verify($password, $user['password'])) {
    json_response(['success' => false, 'errors' => ['Неверный логин или пароль.']]);
}

$_SESSION['user_login'] = $user['login'];
json_response(['success' => true]);
