<?= pd\menubar('Document', [
    pd\menubar_menu('bar-file', 'File', [
        pd\menu_item('New', keys: 'Ctrl N'),
        pd\menu_item('Save', keys: 'Ctrl S'),
        pd\menu_line(),
        pd\menu_item('Print', keys: 'Ctrl P'),
    ]),
    pd\menubar_menu('bar-view', 'View', [
        pd\tag('div', ['role' => 'group', 'aria-label' => 'Size'], [
            pd\menu_item('Half', ...['role' => 'menuitemradio', 'aria-checked' => 'false', 'value' => '50']),
            pd\menu_item('As printed', ...['role' => 'menuitemradio', 'aria-checked' => 'true', 'value' => '100']),
        ]),
    ]),
    pd\menubar_menu('bar-help', 'Help', [pd\menu_item('Keys')]),
]) ?>
