<?php
// Every text through every function, for php.php: name => fn(string $x).
return [
    'ball_valve' => static fn(string $x) => pd\ball_valve($x, $x, [$x, $x], true, $x, $x, title: $x),
    'bolt_ring' => static fn(string $x) => pd\bolt_ring($x, 5, 8, $x, $x, title: $x),
    'pipe_frame' => static fn(string $x) => pd\pipe_frame($x, $x, $x, $x, $x, $x, lang: $x),
    'pipe_progress' => static fn(string $x) => pd\pipe_progress($x, 40, 100, $x, true, $x, $x, title: $x) . pd\pipe_progress($x, null, flowing: $x),
    'pressure_gauge' => static fn(string $x) => pd\pressure_gauge($x, unit: $x, name: $x, title: $x) . pd\pressure_gauge($x, unit: $x, interactive: false, title: $x),
    'ratchet_dial' => static fn(string $x) => pd\ratchet_dial($x, 6, 0, 12, 1, $x, $x, $x, title: $x),
    'rotary_knob' => static fn(string $x) => pd\rotary_knob($x, 14, 0, 30, 1, 7, $x, $x, $x, title: $x),
    'range_faders' => static fn(string $x) => pd\range_faders($x, [300, 1200], 0, 2000, 100, [1, 2], $x, [$x, $x], $x, $x, title: $x),
    'throttle_lever' => static fn(string $x) => pd\throttle_lever($x, $x, [$x => $x, 'b' => $x], $x, $x, title: $x),
    'pull_cord' => static fn(string $x) => pd\pull_cord($x, $x, $x, $x, false, $x, name: $x, value: $x, title: $x),
];
