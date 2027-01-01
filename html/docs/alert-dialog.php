<?= pd\button('Delete order', 'destructive', commandfor: 'delete-order', command: 'show-modal') ?>
<?= pd\alert_dialog(
    'delete-order',
    'Delete SO-1042?',
    'Its papers and remarks go with it. This cannot be undone.',
    'Delete order',
    danger: true,
    icon: 'trash',
) ?>
