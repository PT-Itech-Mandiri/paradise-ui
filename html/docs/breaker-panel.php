<?= pd\breaker_panel('Automatic jobs', [
    ['id' => 'prices', 'label' => 'Stock list', 'note' => 'Every hour', 'on' => true],
    ['id' => 'bank', 'label' => 'Bank statements', 'on' => true, 'tripped' => 'password changed'],
    ['id' => 'mail', 'label' => 'Morning report', 'note' => 'Mondays to Fridays, 07:00'],
], main: true, mainLabel: 'All jobs', mainNote: 'Off for a stocktake') ?>
