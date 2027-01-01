<?php
$orders = [];
for ($i = 0; $i < 8; $i++) {
    $orders[] = [
        'id' => 'SO-' . (1034 - $i),
        'customer' => ['Acme Refinery', 'Contoso Water', 'Fabrikam Power'][$i % 3],
        'tons' => number_format((($i * 37) % 190) / 10 + 0.4, 1),
        'late' => $i % 5 === 0,
    ];
}
?>
<?= pd\card(flush: true, body: pd\data_table('All orders', [
    'id' => ['head' => 'Order', 'sort' => true, 'cell' => fn($o) => pd\tag('b', [], $o['id'])],
    'customer' => ['head' => 'Customer', 'sort' => true],
    'tons' => ['head' => 'Tons', 'sort' => true, 'align' => 'end'],
    'state' => ['head' => 'State', 'cell' => fn($o) => pd\badge($o['late'] ? 'Late' : 'On time', $o['late'] ? 'destructive' : 'success')],
], $orders,
    name: 'orders',
    chosen: ['SO-1033'],
    detail: fn($o) => $o['late'] ? 'The truck did not leave. Call the driver.' : null,
    size: 5,
    noun: 'orders',
)) ?>
