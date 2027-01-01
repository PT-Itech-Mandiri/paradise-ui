<?= pd\user_menu('account', 'Sample User', [
    pd\menu_item('Profile', 'user'),
    pd\menu_item('Settings', 'settings'),
    pd\user_menu_sign_out(),
], email: 'user@example.com', status: 'online', label: 'SU, account of Sample User', align: 'start') ?>
