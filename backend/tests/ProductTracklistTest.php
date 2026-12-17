<?php

declare(strict_types=1);

use App\Core\Database;
use App\Models\ProductModel;

function tracklistProductData(): array
{
    return ['title' => 'Album', 'artist' => 'Artist', 'genre_id' => null, 'type' => 'vinyl',
        'price' => '100.00', 'stock' => 3, 'year' => null, 'description' => null];
}

test('треклист создаётся, переупорядочивается, сохраняется при PATCH без треков и очищается', function () {
    $tracks = [['title' => ' First ', 'duration_seconds' => 225], ['title' => 'Second', 'duration_seconds' => 180]];
    $id = ProductModel::create([...tracklistProductData(), 'tracklist' => $tracks]);
    $detail = ProductModel::toDetailedPublic(ProductModel::findById($id));
    assertSame(['First', 'Second'], array_column($detail['tracklist'], 'title'));
    assertSame([1, 2], array_column($detail['tracklist'], 'position'));
    assertSame([225, 180], array_column($detail['tracklist'], 'duration_seconds'));
    ProductModel::update($id, ['tracklist' => array_reverse($tracks)]);
    ProductModel::update($id, ['title' => 'Updated']);
    assertSame(['Second', 'First'], array_column(ProductModel::tracklistFor($id), 'title'));
    $admin = array_values(array_filter(ProductModel::allAdmin(), fn($p) => $p['id'] === $id))[0];
    assertSame(['Second', 'First'], array_column($admin['tracklist'], 'title'));
    ProductModel::update($id, ['tracklist' => []]);
    assertSame([], ProductModel::tracklistFor($id));
});

test('некорректный треклист не изменяет товар или существующие треки', function () {
    $tracks = [['title' => 'Original', 'duration_seconds' => 60]];
    $id = ProductModel::create([...tracklistProductData(), 'tracklist' => $tracks]);
    $invalid = [null, 'bad', [['title' => '', 'duration_seconds' => 10]],
        [['title' => 'Track', 'duration_seconds' => '60']], [['title' => 'Track', 'duration_seconds' => 0]],
        [['title' => 'Track', 'duration_seconds' => 86400]], [['title' => str_repeat('a', 201), 'duration_seconds' => 60]],
        array_fill(0, 101, $tracks[0])];
    foreach ($invalid as $tracklist) {
        try {
            ProductModel::update($id, ['title' => 'Should not persist', 'tracklist' => $tracklist]);
            throw new RuntimeException('Invalid tracklist accepted');
        } catch (InvalidArgumentException $error) {
            assertSame('Album', ProductModel::findById($id)['title']);
            assertSame('Original', ProductModel::tracklistFor($id)[0]['title']);
        }
    }
    $count = Database::table('products')->count();
    try {
        ProductModel::create([...tracklistProductData(), 'tracklist' => null]);
        throw new RuntimeException('Invalid create accepted');
    } catch (InvalidArgumentException $error) {
        assertSame($count, Database::table('products')->count());
    }
});

test('оборудование не принимает треки, смена типа очищает треклист', function () {
    $id = ProductModel::create([...tracklistProductData(), 'tracklist' => [['title' => 'Track', 'duration_seconds' => 10]]]);
    ProductModel::update($id, ['type' => 'equipment']);
    assertSame([], ProductModel::tracklistFor($id));
    try {
        ProductModel::update($id, ['tracklist' => [['title' => 'Track', 'duration_seconds' => 10]]]);
        throw new RuntimeException('Equipment accepted tracks');
    } catch (InvalidArgumentException $error) {
        assertSame([], ProductModel::tracklistFor($id));
    }
});

test('ошибка записи треков откатывает товар и предыдущий треклист', function () {
    $id = ProductModel::create([...tracklistProductData(), 'tracklist' => [['title' => 'Original', 'duration_seconds' => 60]]]);
    $pdo = Database::connection();
    $pdo->exec("CREATE TEMP TRIGGER fail_track BEFORE INSERT ON product_tracklist WHEN NEW.title = 'Fail' BEGIN SELECT RAISE(ABORT, 'test failure'); END");
    $tracks = [['title' => 'New', 'duration_seconds' => 60], ['title' => 'Fail', 'duration_seconds' => 60]];
    try {
        try {
            ProductModel::update($id, ['title' => 'Changed', 'tracklist' => $tracks]);
            throw new RuntimeException('Expected database failure');
        } catch (PDOException $error) {
            assertSame('Album', ProductModel::findById($id)['title']);
            assertSame('Original', ProductModel::tracklistFor($id)[0]['title']);
        }
        $count = Database::table('products')->count();
        try {
            ProductModel::create([...tracklistProductData(), 'tracklist' => $tracks]);
            throw new RuntimeException('Expected database failure');
        } catch (PDOException $error) {
            assertSame($count, Database::table('products')->count());
        }
    } finally {
        $pdo->exec('DROP TRIGGER fail_track');
    }
});
