<?php
// Every text through every function, for php.php: name => fn(string $x).
return [
    'drawn_tick' => static fn(string $x) => pd\drawn_tick(true, title: $x),
    'glyph' => static fn(string $x) => pd\glyph(['outline' => $x, 'filled' => $x], false, $x, title: $x) . pd\glyph(['outline' => $x, 'filled' => $x], true),
    'item_list' => static fn(string $x) => pd\item_list([pd\list_row($x)], $x, title: $x),
    'list_row' => static fn(string $x) => pd\list_row($x, $x, $x, null, $x, $x, lang: $x)
        . pd\list_row($x, $x, leading: $x, button: true, lang: $x)
        . pd\list_row($x, $x, control: pd\html('<input type="checkbox">'), for: $x, lang: $x)
        . pd\list_row($x, lang: $x),
    'dock' => static fn(string $x) => pd\dock($x, [['id' => $x, 'label' => $x, 'icon' => $x], ['id' => $x, 'label' => $x, 'icon' => $x, 'href' => $x]], $x, title: $x),
    'drawer_stack' => static fn(string $x) => pd\drawer_stack($x, [['id' => $x, 'label' => $x, 'note' => $x, 'body' => $x]], $x, 168, $x, title: $x) . pd\drawer_stack($x, [['id' => $x, 'label' => $x, 'body' => $x]]),
    'shutter_dialog' => static fn(string $x) => pd\shutter_dialog($x, $x, $x, $x, $x, $x, $x, $x, lang: $x),
    'story_player' => static fn(string $x) => pd\story_player($x, $x, [['title' => $x, 'body' => $x]], title: $x),
    'drag_to_bin' => static fn(string $x) => pd\drag_to_bin($x, [['id' => $x, 'name' => $x, 'body' => $x]], empty: $x, title: $x),
    'book_cover' => static fn(string $x) => pd\book_cover($x, $x, $x, true, lang: $x),
    'book_page' => static fn(string $x) => pd\book_page($x, $x, $x, 3, false, $x, $x, lang: $x),
    'book_slots' => static fn(string $x) => pd\book_slots([$x, null], emptyLabel: $x),
    'flip_book' => static fn(string $x) => pd\flip_book($x, [pd\book_page($x)], pd\book_cover($x), pd\book_cover($x, back: true), $x, $x, view: $x, title: $x),
    'pack_opening' => static fn(string $x) => pd\pack_opening([['id' => $x, 'label' => $x, 'front' => $x, 'cards' => [['id' => $x, 'name' => $x, 'rarity' => $x, 'mark' => $x, 'face' => $x]]]], $x, $x, rarities: [$x => ['label' => $x, 'color' => $x, 'level' => 1]], title: $x),
];
