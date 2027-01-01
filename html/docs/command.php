<?= pd\button(['Open the palette', pd\kbd('Ctrl', 'K')], 'outline', commandfor: 'palette', command: 'show-modal') ?>
<?= pd\command('palette', [
    'Pages' => [
        pd\command_item('Orders', 'truck', href: '#orders'),
        pd\command_item('Products', 'box', words: 'stock goods', href: '#products'),
    ],
    'Actions' => [
        pd\command_item('New order', 'plus', 'N', value: 'new-order'),
        pd\command_item('New quotation', 'file-invoice', words: 'price offer', value: 'new-quotation'),
    ],
]) ?>
