<?php

use App\Livewire\Orders;
use Illuminate\Support\Facades\Route;

Route::get('/', Orders::class)->name('orders');
