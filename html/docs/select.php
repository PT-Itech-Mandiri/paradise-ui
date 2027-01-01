<?= pd\select('payment', [
    '30' => '30 days',
    '45' => '45 days',
    '0' => ['label' => 'In advance', 'note' => '2% less'],
], 'Payment', placeholder: 'Choose one', wrong: 'Choose when they pay', required: true) ?>
