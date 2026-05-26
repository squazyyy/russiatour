<?php
session_start();

const USERS_FILE = __DIR__ . '/../data/users.json';

function json_response(array $data): void {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function get_users(): array {
    if (!file_exists(USERS_FILE)) {
        file_put_contents(USERS_FILE, json_encode([], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    }

    $json = file_get_contents(USERS_FILE);
    $users = json_decode($json, true);

    return is_array($users) ? $users : [];
}

function save_users(array $users): void {
    file_put_contents(USERS_FILE, json_encode($users, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}

function find_user_by_login(string $login): ?array {
    foreach (get_users() as $user) {
        if (strtolower($user['login']) === strtolower($login)) {
            return $user;
        }
    }
    return null;
}

function find_user_by_email(string $email): ?array {
    foreach (get_users() as $user) {
        if (strtolower($user['email']) === strtolower($email)) {
            return $user;
        }
    }
    return null;
}

function current_user(): ?array {
    if (!isset($_SESSION['user_login'])) {
        return null;
    }

    return find_user_by_login($_SESSION['user_login']);
}

function public_user(array $user): array {
    return [
        'login' => $user['login'],
        'email' => $user['email'],
        'createdAt' => $user['created_at'] ?? ''
    ];
}
