<?php

declare(strict_types=1);

namespace App\Models;

use App\Core\Database;

class RefreshTokenModel
{
    public static function create(int $userId, string $tokenHash, string $expiresAt): int
    {
        return Database::table('refresh_tokens')->insert([
            'user_id' => $userId,
            'token_hash' => $tokenHash,
            'expires_at' => $expiresAt,
            'revoked_at' => null,
            'created_at' => date('c'),
        ]);
    }

    public static function findByHash(string $tokenHash): ?array
    {
        return Database::table('refresh_tokens')->where('token_hash', $tokenHash)->first();
    }

    public static function revoke(string $tokenHash): void
    {
        Database::table('refresh_tokens')
            ->where('token_hash', $tokenHash)
            ->update(['revoked_at' => date('c')]);
    }

    public static function revokeIfActive(string $tokenHash): bool
    {
        $stmt = Database::connection()->prepare(
            'UPDATE refresh_tokens SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL',
        );
        $stmt->execute([date('c'), $tokenHash]);
        return $stmt->rowCount() > 0;
    }

    public static function revokeAllForUser(int $userId): void
    {
        Database::table('refresh_tokens')
            ->where('user_id', $userId)
            ->update(['revoked_at' => date('c')]);
    }
}
