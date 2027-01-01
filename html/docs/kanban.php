<?php
$job = static fn(string $id, string $title, string $customer) => [
    'id' => $id,
    'name' => $id,
    'body' => [
        pd\tag('p', ['style' => 'font-weight:600'], $title),
        pd\tag('p', ['style' => 'color:var(--muted-foreground);font-size:var(--fs-small)'], $customer),
        pd\badge($id, style: 'margin-top:0.375rem'),
    ],
];
?>
<?= pd\kanban('Orders of this week', [
    ['id' => 'new', 'title' => 'To pick', 'cards' => [
        $job('SO-1051', 'Seamless pipe 6 in', 'Acme Refinery'),
        $job('SO-1052', 'Weld neck flanges 4 in', 'Contoso Water'),
        $job('SO-1053', 'Spiral gaskets 6 in', 'Fabrikam Power'),
    ]],
    ['id' => 'doing', 'title' => 'Packing', 'limit' => 2, 'cards' => [
        $job('SO-1048', 'Butterfly valves 8 in', 'Litware Chemical'),
    ]],
    ['id' => 'done', 'title' => 'On the road', 'cards' => []],
], name: 'board') ?>
