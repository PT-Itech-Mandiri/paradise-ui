<?= pd\button('Ask for a price', commandfor: 'ask', command: 'show-modal') ?>
<?= pd\dialog(
    'ask',
    'Ask for a price',
    pd\input('goods', 'What do you need?', placeholder: '240 m of 6 in pipe', id: 'ask-goods'),
    text: 'We answer within one working day.',
    footer: [pd\dialog_close('ask'), pd\button('Send', type: 'submit')],
    form: ['method' => 'dialog'],
) ?>
