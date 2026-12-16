<?php

declare(strict_types=1);

namespace App\Core;

class RateLimiter
{
    public static function hit(string $key, int $maxAttempts, int $windowSeconds): bool
    {
        $pdo = Database::connection();

        $pdo->prepare('DELETE FROM rate_limits WHERE created_at < ?')
            ->execute([date('c', time() - 3600)]);

        $pdo->prepare('INSERT INTO rate_limits (key, created_at) VALUES (?, ?)')
            ->execute([$key, date('c')]);

        $since = date('c', time() - $windowSeconds);
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM rate_limits WHERE key = ? AND created_at > ?');
        $stmt->execute([$key, $since]);

        return (int) $stmt->fetchColumn() > $maxAttempts;
    }
}
