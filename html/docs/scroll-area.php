<?= pd\scroll_area(
    pd\tag('ul', ['style' => 'margin: 0; padding: 0; list-style: none'], array_map(
        static fn(int $i) => pd\tag('li', ['style' => 'padding: 0.625rem 1rem' . ($i < 24 ? '; border-bottom: 1px solid var(--border)' : '')], "$i in"),
        range(1, 24),
    )),
    'Sizes',
    style: 'width: 100%; max-width: 20rem; height: 13rem; border: 1px solid var(--edge); border-radius: var(--r-field); background: var(--card)',
) ?>
