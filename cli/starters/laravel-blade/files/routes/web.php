<?php

use App\Http\Controllers\OrderController;
use Illuminate\Support\Facades\Route;

Route::get('/', [OrderController::class, 'index'])->name('orders');
Route::post('/orders', [OrderController::class, 'store'])->name('orders.store');
Route::delete('/orders/sent', [OrderController::class, 'clear'])->name('orders.clear');
Route::get('/orders.csv', [OrderController::class, 'csv'])->name('orders.csv');
Route::post('/customers', [OrderController::class, 'customer'])->name('customers.store');
