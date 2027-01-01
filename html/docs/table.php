<?php
$orders = [
    ['id' => 'SO-1042', 'customer' => 'Acme Refinery', 'tons' => '12.4', 'state' => ['Open', 'info']],
    ['id' => 'SO-1041', 'customer' => 'Northwind Foods', 'tons' => '3.2', 'state' => ['Packed', 'warning']],
];
?>
<?= pd\table('Orders', [
    'id' => 'Order',
    'customer' => 'Customer',
    'tons' => ['head' => 'Tons', 'align' => 'end'],
    'state' => ['head' => 'State', 'cell' => fn($o) => pd\badge(...$o['state'], dot: true)],
], $orders) ?>
