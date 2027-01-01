<?= pd\menu('more', 'Actions', [
    pd\menu_item('Print', 'printer', 'Ctrl P'),
    pd\menu_item('Download as CSV', 'download', href: '#csv'),
    pd\menu_line(),
    pd\menu_item('Delete', 'trash', danger: true),
], 'start') ?>
