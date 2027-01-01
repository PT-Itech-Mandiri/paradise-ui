<?php
/**
 * The showpieces and moving controls for plain PHP, beside paradise.php:
 *
 *     require 'paradise-play.php';
 *     echo pd\rocker_switch('pump', 'Pump');
 *
 * The page needs paradise-play.css and paradise-play.js as well: pd\head(play: true) writes all four lines.
 */
declare(strict_types=1);

namespace pd;

require_once __DIR__ . '/paradise.php';
foreach (glob(__DIR__ . '/play/*.php') ?: [] as $file) {
    require_once $file;
}
