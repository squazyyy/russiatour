<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'errors' => ['Неверный способ запроса.']]);
}

$email = trim($_POST['email'] ?? '');
$login = trim($_POST['login'] ?? '');
$password = $_POST['password'] ?? '';
$errors = [];

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Введите корректную почту.';
}

if (strlen($login) < 5) {
    $errors[] = 'Логин должен быть не менее 5 символов.';
}

if (strlen($password) < 8) {
    $errors[] = 'Пароль должен быть не менее 8 символов.';
}

if (find_user_by_email($email)) {
    $errors[] = 'Пользователь с такой почтой уже зарегистрирован.';
}

if (find_user_by_login($login)) {
    $errors[] = 'Такой логин уже занят.';
}

if ($errors) {
    json_response(['success' => false, 'errors' => $errors]);
}

$users = get_users();
$users[] = [
    'email' => $email,
    'login' => $login,
    'password' => password_hash($password, PASSWORD_DEFAULT),
    'created_at' => date('d.m.Y H:i')
];

save_users($users);
$_SESSION['user_login'] = $login;

json_response(['success' => true]);
