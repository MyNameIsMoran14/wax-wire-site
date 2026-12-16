<?php

declare(strict_types=1);

use App\Core\Database;
use App\Models\ProductModel;

test('new arrivals exclude old and future products while combining with price filters', function () {
    foreach (['-40 days', '-2 days', '-1 day', '+2 days'] as $index => $date) {
        $id = makeProduct(stock: 5, price: (string) (($index + 1) * 100));
        Database::table('products')->where('id', $id)->update([
            'title' => 'arrivals-window-fixture',
            'created_at' => (new DateTimeImmutable($date))->format('c'),
        ]);
    }
    assertSame(4, ProductModel::search(['q' => 'arrivals-window-fixture'])['total']);
    $arrivals = ProductModel::search(['q' => 'arrivals-window-fixture', 'new' => true]);
    assertSame(2, $arrivals['total']);
    $filtered = ProductModel::search([
        'q' => 'arrivals-window-fixture', 'new' => true, 'price_min' => '250', 'type' => 'vinyl',
    ]);
    assertSame(1, $filtered['total']);
    assertSame('300.00', $filtered['items'][0]['price']);
});

test('new arrivals paginate the filtered result and count before applying the page limit', function () {
    for ($index = 0; $index < 14; $index++) {
        $id = makeProduct(stock: 1);
        Database::table('products')->where('id', $id)->update([
            'title' => 'arrivals-pagination-fixture',
            'created_at' => (new DateTimeImmutable($index === 13 ? '-40 days' : '-1 day'))->format('c'),
        ]);
    }
    $filters = ['q' => 'arrivals-pagination-fixture', 'new' => true];
    $first = ProductModel::search($filters);
    $second = ProductModel::search([...$filters, 'page' => 2]);
    assertSame(13, $first['total']);
    assertSame(12, count($first['items']));
    assertSame(13, $second['total']);
    assertSame(1, count($second['items']));
    assertSame([], array_intersect(array_column($first['items'], 'id'), array_column($second['items'], 'id')));
});
