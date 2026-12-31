<?php

use Illuminate\Support\Facades\Route;

Route::view('/live', 'live-page', ['at' => 'one']);
Route::view('/live/two', 'live-page', ['at' => 'two']);
