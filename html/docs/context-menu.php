<?= pd\context_menu('file-menu', 'Right click here, or press long', [
    pd\menu_item('Open'),
    pd\menu_item('Copy', keys: 'Ctrl C'),
    pd\menu_line(),
    pd\menu_item('Delete', danger: true),
], 'File', box: true) ?>
