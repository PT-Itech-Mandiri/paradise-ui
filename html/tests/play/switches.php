<?php
// Every text through every function, for php.php: name => fn(string $x).
return [
    'rocker_switch' => static fn(string $x) => pd\rocker_switch($x, $x, $x, $x, true, $x, title: $x),
    'toggle_switch_3d' => static fn(string $x) => pd\toggle_switch_3d($x, $x, $x, true, $x, $x, title: $x) . pd\toggle_switch_3d($x),
    'press_checkbox' => static fn(string $x) => pd\press_checkbox($x, $x, $x, true, $x, $x, title: $x),
    'push_button' => static fn(string $x) => pd\push_button($x, $x, $x, $x, true, $x, title: $x),
    'key_bank' => static fn(string $x) => pd\key_bank($x, $x, [$x => $x, 'b' => ['label' => $x, 'icon' => $x, 'iconOnly' => true]], $x, false, $x, title: $x) . pd\key_bank($x, $x, [$x => $x], [$x], true),
    'sound_key' => static fn(string $x) => pd\sound_key($x, true, $x, $x, $x, [$x, $x, $x], title: $x),
    'guard_button' => static fn(string $x) => pd\guard_button($x, $x, $x, 5, false, $x, $x, $x, $x, title: $x),
    'hold_button' => static fn(string $x) => pd\hold_button($x, 5, $x, $x, $x, $x, $x, $x, $x, title: $x),
    'slide_unlock' => static fn(string $x) => pd\slide_unlock($x, $x, $x, $x, 0, false, $x, title: $x),
    'breaker_panel' => static fn(string $x) => pd\breaker_panel($x, [['id' => $x, 'label' => $x, 'note' => $x], ['id' => 'b', 'label' => $x, 'tripped' => $x]], true, $x, $x, false, $x, $x, $x, title: $x),
];
