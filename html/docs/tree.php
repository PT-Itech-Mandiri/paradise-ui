<?= pd\tree('Places', [
    ['id' => 'one', 'label' => 'Warehouse 1', 'children' => [
        ['id' => 'rack-a', 'label' => 'Rack A', 'note' => '310 t'],
        ['id' => 'rack-b', 'label' => 'Rack B', 'note' => '560 t'],
    ]],
    ['id' => 'two', 'label' => 'Warehouse 2', 'children' => [
        ['id' => 'valves', 'label' => 'Valves', 'note' => '180 t'],
    ]],
    ['id' => 'yard', 'label' => 'Yard', 'note' => '890 t'],
], selected: 'rack-b', open: ['one']) ?>
