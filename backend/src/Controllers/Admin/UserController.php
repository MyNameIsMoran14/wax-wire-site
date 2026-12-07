<?php

declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Core\Auth;
use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Models\UserModel;

class UserController
{
    public function index(Request $request): void
    {
        Auth::requireRole($request, 'admin');
        Response::json(array_map([UserModel::class, 'toPublic'], UserModel::all()));
    }

    public function store(Request $request): void
    {
        $actor = Auth::requireRole($request, 'admin');
        $data = $request->all();
        $data['role'] ??= 'user';
        foreach (['name', 'email', 'password', 'role'] as $field) {
            if (!isset($data[$field]) || !is_string($data[$field])) {
                Response::error('validation_error', 'Заполните имя, email, пароль и роль', 400);
            }
        }
        $data['name'] = trim($data['name']);
        $data['email'] = trim($data['email']);
        $errors = Validator::validate($data, [
            'name' => ['required'],
            'email' => ['required', 'email'],
            'password' => ['required', 'min:8'],
            'role' => ['required', 'in:user,admin'],
        ]);
        if ($errors !== []) {
            Response::error('validation_error', 'Проверьте имя, email, роль и пароль (не менее 8 символов)', 400);
        }
        if (strlen($data['password']) > 72) {
            Response::error('validation_error', 'Пароль слишком длинный. Максимум 72 байта', 400);
        }
        $passwordHash = password_hash($data['password'], PASSWORD_DEFAULT);
        try {
            $user = UserModel::createByAdmin((int) $actor['id'], $data['email'], $passwordHash, $data['name'], $data['role']);
        } catch (\DomainException $error) {
            $this->respondToError($error);
        }
        Response::json(UserModel::toPublic($user), 201);
    }

    public function updateRole(Request $request, string $id): void
    {
        $actor = Auth::requireRole($request, 'admin');
        if (!ctype_digit($id) || (int) $id < 1) {
            Response::error('user_not_found', 'Пользователь не найден', 404);
        }
        $role = $request->input('role');
        if (!is_string($role) || !in_array($role, ['user', 'admin'], true)) {
            Response::error('validation_error', 'Выберите роль пользователя или администратора', 400);
        }
        try {
            $user = UserModel::changeRoleByAdmin((int) $actor['id'], (int) $id, $role);
        } catch (\DomainException $error) {
            $this->respondToError($error);
        }
        Response::json(UserModel::toPublic($user));
    }

    private function respondToError(\DomainException $error): never
    {
        $messages = [
            'forbidden' => 'Недостаточно прав',
            'email_taken' => 'Этот email уже зарегистрирован',
            'user_not_found' => 'Пользователь не найден',
            'last_admin' => 'Сначала назначьте другого администратора. У сайта должен остаться хотя бы один администратор',
        ];
        Response::error($error->getMessage(), $messages[$error->getMessage()], $error->getCode());
    }
}
