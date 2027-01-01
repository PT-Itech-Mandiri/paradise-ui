<?= pd\button('Show the order', 'outline', commandfor: 'order', command: 'show-modal') ?>
<?= pd\drawer(
    'order',
    'SO-1042',
    'Twelve tons of pipe, due on 22 January 2027.',
    text: 'Acme Refinery',
    footer: [pd\dialog_close('order', 'Close'), pd\button('Approve')],
) ?>
