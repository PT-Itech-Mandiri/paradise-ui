<?php

use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\MessageBag;
use Illuminate\Support\ViewErrorBag;

Route::view('/live', 'live-page', ['at' => 'one']);
Route::view('/live/two', 'live-page', ['at' => 'two']);

/** Every part of ui/html/docs as it is written there. */
Route::get('/parts/{one?}', function (?string $one = null) {
    $alone = ['sidebar', 'toast'];
    $names = array_map(fn ($f) => basename($f, '.blade.php'), glob(resource_path('views/parts/*.blade.php')));
    sort($names);
    $parts = [];
    foreach ($one ? [$one] : array_diff($names, $alone) as $name) {
        $orders = [
            (object) ['number' => 'SO-1042', 'customer' => 'Acme Refinery', 'tons' => '12.4', 'late' => false],
            (object) ['number' => 'SO-1041', 'customer' => 'Northwind Foods', 'tons' => '3.2', 'late' => true],
        ];
        $errors = new ViewErrorBag;
        session()->forget('_old_input');
        if ($name === 'input') {
            session()->put('_old_input', ['tons' => '900']);
            $errors->put('default', new MessageBag(['tons' => ['Write a number between 0.1 and 500']]));
        }
        if ($name === 'pagination') {
            $orders = new LengthAwarePaginator([], 287, 25, 4, ['path' => '/']);
        }
        view()->share('errors', $errors);
        $parts[$name] = view("parts.$name", ['orders' => $orders])->render();
    }
    session()->forget('_old_input');

    return view('parts-page', ['parts' => $parts]);
});

/** What Laravel writes by itself: links() of every kind of paginator, and the views that Livewire asks for. */
Route::get('/links', function () {
    $orders = new LengthAwarePaginator([], 287, 25, 4, ['path' => '/']);
    $simple = new Illuminate\Pagination\Paginator(range(1, 26), 25, 2, ['path' => '/']);

    return response()->json([
        'links' => (string) $orders->links(data: ['noun' => 'orders']),
        'simple' => (string) $simple->links(),
        'livewire' => view('livewire::tailwind', ['paginator' => $orders])->render(),
        'livewire simple' => view('livewire::simple-tailwind', ['paginator' => $simple])->render(),
    ]);
});

/** The screens, as a person would route them. */
Route::get('/screens/{page}', fn (string $page) => view("screens.$page"))->where('page', '[a-z-]+');
