<?php
// Every text through every function, for php.php: name => fn(string $x).
return [
    'segmented_control' => static fn(string $x) => pd\segmented_control($x, $x, [$x => $x, 'b' => ['label' => $x, 'icon' => $x, 'iconOnly' => true]], $x, $x, title: $x),
    'spring_tabs' => static fn(string $x) => pd\spring_tabs($x, [$x => ['label' => $x, 'badge' => $x, 'icon' => $x, 'controls' => $x]], $x, $x, title: $x),
    'stepper' => static fn(string $x) => pd\stepper([['label' => $x, 'note' => $x], $x], 1, true, $x, title: $x),
    'roll_stepper' => static fn(string $x) => pd\roll_stepper($x, $x, 3, 0, 9, $x, $x, $x, title: $x),
    'drum_picker' => static fn(string $x) => pd\drum_picker($x, [$x => ['label' => $x, 'options' => [$x => $x]]], [$x => $x], title: $x),
    'bubble_slider' => static fn(string $x) => pd\bubble_slider($x, $x, 3, tone: $x, format: $x, title: $x),
    'code_lock' => static fn(string $x) => pd\code_lock($x, $x, 4, $x, $x, $x, $x, title: $x),
    'count_up' => static fn(string $x) => pd\count_up(3, locale: $x, format: ['unit' => $x], text: $x, title: $x),
    'download_morph_button' => static fn(string $x) => pd\download_morph_button($x, $x, $x, title: $x),
    'magnetic_pill' => static fn(string $x) => pd\magnetic_pill($x, $x, $x, $x, true, $x, title: $x),
];
