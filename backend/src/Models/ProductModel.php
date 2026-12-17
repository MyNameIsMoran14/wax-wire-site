<?php

declare(strict_types=1);

namespace App\Models;

use App\Core\Database;

class ProductModel
{
    public const PER_PAGE = 12;

    private const VALID_TYPES = ['vinyl', 'cd', 'equipment'];

    /**
     * @param array{genre?: int, type?: string, price_min?: string, price_max?: string, q?: string, sort?: string, page?: int, new?: bool} $filters
     * @return array{items: list<array>, page: int, total: int}
     */
    public static function search(array $filters): array
    {
        $pdo = Database::connection();

        $where = [];
        $bindings = [];

        if (isset($filters['genre'])) {
            $where[] = 'p.genre_id = ?';
            $bindings[] = $filters['genre'];
        }

        if (isset($filters['type']) && in_array($filters['type'], self::VALID_TYPES, true)) {
            $where[] = 'p.type = ?';
            $bindings[] = $filters['type'];
        }

        if (isset($filters['price_min']) && is_numeric($filters['price_min'])) {
            $where[] = 'CAST(p.price AS REAL) >= ?';
            $bindings[] = (float) $filters['price_min'];
        }

        if (isset($filters['price_max']) && is_numeric($filters['price_max'])) {
            $where[] = 'CAST(p.price AS REAL) <= ?';
            $bindings[] = (float) $filters['price_max'];
        }

        if (isset($filters['q']) && $filters['q'] !== '') {
            $where[] = "(p.title LIKE ? ESCAPE '\\' OR p.artist LIKE ? ESCAPE '\\')";
            $needle = '%' . self::escapeLike($filters['q']) . '%';
            $bindings[] = $needle;
            $bindings[] = $needle;
        }

        if (($filters['new'] ?? false) === true) {
            $now = time();
            $where[] = 'julianday(p.created_at) BETWEEN julianday(?) AND julianday(?)';
            $bindings[] = gmdate('c', $now - 30 * 86400);
            $bindings[] = gmdate('c', $now);
        }

        $whereSql = $where === [] ? '' : ' WHERE ' . implode(' AND ', $where);

        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM products p$whereSql");
        $countStmt->execute($bindings);
        $total = (int) $countStmt->fetchColumn();

        $orderSql = match ($filters['sort'] ?? 'new') {
            'price_asc' => 'CAST(p.price AS REAL) ASC',
            'price_desc' => 'CAST(p.price AS REAL) DESC',
            default => 'p.id DESC',
        };

        $page = max(1, (int) ($filters['page'] ?? 1));
        $offset = self::PER_PAGE * ($page - 1);

        $stmt = $pdo->prepare(
            "SELECT p.*, g.id AS joined_genre_id, g.name AS joined_genre_name
             FROM products p
             LEFT JOIN genres g ON g.id = p.genre_id
             $whereSql
             ORDER BY $orderSql
             LIMIT ? OFFSET ?",
        );
        $stmt->execute([...$bindings, self::PER_PAGE, $offset]);

        return [
            'items' => array_map([self::class, 'rowToPublic'], $stmt->fetchAll()),
            'page' => $page,
            'total' => $total,
        ];
    }

    public static function findById(int $id): ?array
    {
        $stmt = Database::connection()->prepare(
            'SELECT p.*, g.id AS joined_genre_id, g.name AS joined_genre_name
             FROM products p
             LEFT JOIN genres g ON g.id = p.genre_id
             WHERE p.id = ?',
        );
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row === false ? null : $row;
    }

    public static function allAdmin(): array
    {
        $pdo = Database::connection();
        $products = $pdo->query(
            'SELECT p.*, g.id AS joined_genre_id, g.name AS joined_genre_name
             FROM products p LEFT JOIN genres g ON g.id = p.genre_id ORDER BY p.id DESC',
        )->fetchAll();
        $tracklists = [];
        foreach ($pdo->query('SELECT product_id, position, title, duration_seconds FROM product_tracklist ORDER BY position') as $track) {
            $productId = (int) $track['product_id'];
            unset($track['product_id']);
            $tracklists[$productId][] = $track;
        }
        return array_map(static fn (array $row) => [
            ...self::rowToPublic($row),
            'tracklist' => $tracklists[(int) $row['id']] ?? [],
        ], $products);
    }

    /** @param array{title: string, artist: string, genre_id: ?int, type: string, price: string, stock: int, year: ?int, description: ?string, tracklist?: array} $data */
    public static function create(array $data): int
    {
        $tracklist = self::validateTracklist(array_key_exists('tracklist', $data) ? $data['tracklist'] : [], $data['type']);
        $pdo = Database::connection();
        $pdo->beginTransaction();
        try {
            $id = Database::table('products')->insert([
                'title' => $data['title'],
                'artist' => $data['artist'],
                'genre_id' => $data['genre_id'],
                'type' => $data['type'],
                'price' => $data['price'],
                'stock' => $data['stock'],
                'year' => $data['year'],
                'description' => $data['description'],
                'cover_url' => null,
                'created_at' => date('c'),
            ]);
            self::replaceTracklist($id, $tracklist);
            $pdo->commit();
            return $id;
        } catch (\Throwable $error) {
            $pdo->rollBack();
            throw $error;
        }
    }

    public static function update(int $id, array $data): bool
    {
        $pdo = Database::connection();
        $pdo->exec('BEGIN IMMEDIATE');
        try {
            $product = self::findById($id);
            if ($product === null) {
                $pdo->exec('ROLLBACK');
                return false;
            }
            $type = $data['type'] ?? $product['type'];
            $tracklist = array_key_exists('tracklist', $data)
                ? self::validateTracklist($data['tracklist'], $type)
                : ($type === 'equipment' ? [] : null);
            unset($data['tracklist']);
            if ($data !== []) {
                Database::table('products')->where('id', $id)->update($data);
            }
            if ($tracklist !== null) {
                self::replaceTracklist($id, $tracklist);
            }
            $pdo->exec('COMMIT');
            return true;
        } catch (\Throwable $error) {
            $pdo->exec('ROLLBACK');
            throw $error;
        }
    }

    private static function validateTracklist(mixed $tracks, string $type): array
    {
        if (!is_array($tracks) || !array_is_list($tracks) || count($tracks) > 100) {
            throw new \InvalidArgumentException('Треклист должен содержать не более 100 треков');
        }
        if ($type === 'equipment' && $tracks !== []) {
            throw new \InvalidArgumentException('У оборудования не может быть треклиста');
        }
        $result = [];
        foreach ($tracks as $index => $track) {
            if (!is_array($track) || !is_string($track['title'] ?? null)
                || trim($track['title']) === '' || mb_strlen(trim($track['title'])) > 200
                || !is_int($track['duration_seconds'] ?? null)
                || $track['duration_seconds'] < 1 || $track['duration_seconds'] > 86399) {
                throw new \InvalidArgumentException('Трек ' . ($index + 1) . ': укажите название до 200 символов и длительность от 1 секунды до 23:59:59');
            }
            $result[] = ['title' => trim($track['title']), 'duration_seconds' => $track['duration_seconds']];
        }
        return $result;
    }

    private static function replaceTracklist(int $productId, array $tracks): void
    {
        $pdo = Database::connection();
        $pdo->prepare('DELETE FROM product_tracklist WHERE product_id = ?')->execute([$productId]);
        $insert = $pdo->prepare('INSERT INTO product_tracklist (product_id, position, title, duration_seconds) VALUES (?, ?, ?, ?)');
        foreach ($tracks as $index => $track) {
            $insert->execute([$productId, $index + 1, $track['title'], $track['duration_seconds']]);
        }
    }

    public static function delete(int $id): bool
    {
        return Database::table('products')->where('id', $id)->delete() > 0;
    }

    public static function setCoverUrl(int $id, string $url): void
    {
        Database::table('products')->where('id', $id)->update(['cover_url' => $url]);
    }

    public static function tracklistFor(int $productId): array
    {
        $stmt = Database::connection()->prepare(
            'SELECT position, title, duration_seconds FROM product_tracklist WHERE product_id = ? ORDER BY position ASC',
        );
        $stmt->execute([$productId]);
        return $stmt->fetchAll();
    }

    public static function rowToPublic(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'title' => $row['title'],
            'artist' => $row['artist'],
            'genre' => $row['joined_genre_id'] !== null
                ? ['id' => (int) $row['joined_genre_id'], 'name' => $row['joined_genre_name']]
                : null,
            'type' => $row['type'],
            'price' => number_format((float) $row['price'], 2, '.', ''),
            'stock' => (int) $row['stock'],
            'year' => $row['year'] !== null ? (int) $row['year'] : null,
            'description' => $row['description'],
            'cover_url' => $row['cover_url'],
            'created_at' => $row['created_at'],
        ];
    }

    public static function toDetailedPublic(array $row): array
    {
        return [
            ...self::rowToPublic($row),
            'tracklist' => array_map(static fn (array $t) => [
                'position' => (int) $t['position'],
                'title' => $t['title'],
                'duration_seconds' => (int) $t['duration_seconds'],
            ], self::tracklistFor((int) $row['id'])),
        ];
    }

    private static function escapeLike(string $value): string
    {
        return str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $value);
    }
}
