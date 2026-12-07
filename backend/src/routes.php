<?php

declare(strict_types=1);

// Регистрация маршрутов. $router создаётся в public/index.php и передаётся сюда.

use App\Controllers\Admin\GenreController as AdminGenreController;
use App\Controllers\Admin\UserController as AdminUserController;
use App\Controllers\Admin\OrderController as AdminOrderController;
use App\Controllers\Admin\ProductController as AdminProductController;
use App\Controllers\AuthController;
use App\Controllers\ProfileImageController;
use App\Controllers\CartController;
use App\Controllers\FavoriteController;
use App\Controllers\GenreController;
use App\Controllers\OrderController;
use App\Controllers\ProductController;

/** @var \App\Core\Router $router */

$router->post('/api/v1/auth/register', [AuthController::class, 'register']);
$router->post('/api/v1/auth/login', [AuthController::class, 'login']);
$router->post('/api/v1/auth/refresh', [AuthController::class, 'refresh']);
$router->post('/api/v1/auth/logout', [AuthController::class, 'logout']);
$router->get('/api/v1/auth/me', [AuthController::class, 'me']);
$router->patch('/api/v1/auth/me', [AuthController::class, 'updateProfile']);
$router->patch('/api/v1/auth/me/password', [AuthController::class, 'updatePassword']);
$router->post('/api/v1/auth/me/images/{kind}', [ProfileImageController::class, 'upload']);
$router->delete('/api/v1/auth/me/images/{kind}', [ProfileImageController::class, 'remove']);

$router->get('/api/v1/genres', [GenreController::class, 'index']);
$router->get('/api/v1/products', [ProductController::class, 'index']);
$router->get('/api/v1/products/{id}', [ProductController::class, 'show']);

$router->get('/api/v1/admin/users', [AdminUserController::class, 'index']);
$router->post('/api/v1/admin/users', [AdminUserController::class, 'store']);
$router->patch('/api/v1/admin/users/{id}/role', [AdminUserController::class, 'updateRole']);

$router->get('/api/v1/admin/products', [AdminProductController::class, 'index']);
$router->post('/api/v1/admin/products', [AdminProductController::class, 'store']);
$router->patch('/api/v1/admin/products/{id}', [AdminProductController::class, 'update']);
$router->delete('/api/v1/admin/products/{id}', [AdminProductController::class, 'destroy']);
$router->post('/api/v1/admin/products/{id}/image', [AdminProductController::class, 'uploadImage']);

$router->get('/api/v1/admin/genres', [AdminGenreController::class, 'index']);
$router->post('/api/v1/admin/genres', [AdminGenreController::class, 'store']);
$router->patch('/api/v1/admin/genres/{id}', [AdminGenreController::class, 'update']);
$router->delete('/api/v1/admin/genres/{id}', [AdminGenreController::class, 'destroy']);

$router->get('/api/v1/cart', [CartController::class, 'index']);
$router->post('/api/v1/cart/items', [CartController::class, 'store']);
$router->patch('/api/v1/cart/items/{productId}', [CartController::class, 'update']);
$router->delete('/api/v1/cart/items/{productId}', [CartController::class, 'destroy']);

$router->get('/api/v1/favorites', [FavoriteController::class, 'index']);
$router->post('/api/v1/favorites/{productId}', [FavoriteController::class, 'store']);
$router->delete('/api/v1/favorites/{productId}', [FavoriteController::class, 'destroy']);

$router->get('/api/v1/orders', [OrderController::class, 'index']);
$router->post('/api/v1/orders', [OrderController::class, 'store']);
$router->get('/api/v1/orders/{id}', [OrderController::class, 'show']);
$router->patch('/api/v1/orders/{id}/cancel', [OrderController::class, 'cancel']);

$router->get('/api/v1/admin/orders', [AdminOrderController::class, 'index']);
$router->patch('/api/v1/admin/orders/{id}/status', [AdminOrderController::class, 'updateStatus']);

$router->post('/api/v1/auth/email/code', [AuthController::class, 'requestEmailCode']);
$router->post('/api/v1/auth/email/verify', [AuthController::class, 'verifyEmailCode']);

$router->get('/api/v1/auth/google', [AuthController::class, 'googleStart']);
$router->get('/api/v1/auth/google/callback', [AuthController::class, 'googleCallback']);
