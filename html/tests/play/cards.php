<?php
// Every text through every function, for php.php: name => fn(string $x).
$card = static fn(string $x) => [['id' => $x, 'name' => $x, 'face' => $x]];
return [
    'with_style' => static fn(string $x) => pd\tag('div', pd\with_style($x, ['style' => $x]), ''),
    'card_face' => static fn(string $x) => pd\card_face($x, title: $x),
    'card_fan' => static fn(string $x) => pd\card_fan($x, $card($x), $x, $x, false, id: $x, title: $x),
    'card_stack' => static fn(string $x) => pd\card_stack($x, $card($x), 0, before: $x, next: $x, title: $x),
    'card_inspector' => static fn(string $x) => pd\card_inspector($x, $x, $x, $x, $x, edge: $x, turn_label: $x, put_label: $x, id: $x, title: $x),
    'swipe_deck' => static fn(string $x) => pd\swipe_deck($x, $card($x), $x, $x, $x, $x, undo: $x, title: $x),
    'tilt_card' => static fn(string $x) => pd\tilt_card($x, radius: $x, title: $x),
    'tilt_layer' => static fn(string $x) => pd\tilt_layer($x, title: $x),
    'tactile_card' => static fn(string $x) => pd\tactile_card($x, $x, title: $x),
    'tear_ticket' => static fn(string $x) => pd\tear_ticket($x, $x, $x, $x, title: $x),
    'paper_tray' => static fn(string $x) => pd\paper_tray($x, $x, $x, $x, id: $x, title: $x),
    'stamp_pad' => static fn(string $x) => pd\stamp_pad($x, [['value' => $x, 'label' => $x, 'mark' => $x, 'tone' => $x]], $x, $x, $x, $x, $x, id: $x, title: $x),
    'medal_reveal' => static fn(string $x) => pd\medal_reveal($x, $x, $x, $x, [$x, $x], title: $x),
];
