<?php
declare(strict_types=1);

/** The orders are invented and live in the session. Ask your database for the real ones and keep the shape. */
const STATES = [
    'open' => ['Open', 'info'],
    'packed' => ['Packed', 'warning'],
    'sent' => ['Sent', 'success'],
    'late' => ['Late', 'destructive'],
];
const TERMS = ['30' => '30 days', '45' => '45 days', '0' => ['label' => 'In advance', 'note' => '2% less']];

function first_orders(): array
{
    return [
        ['id' => 'SO-1042', 'customer' => 'Acme Refinery', 'tons' => 12.4, 'due' => '2027-01-22', 'state' => 'open'],
        ['id' => 'SO-1041', 'customer' => 'Northwind Foods', 'tons' => 3.2, 'due' => '2027-01-19', 'state' => 'packed'],
        ['id' => 'SO-1040', 'customer' => 'Contoso Water', 'tons' => 8.0, 'due' => '2027-01-15', 'state' => 'sent'],
        ['id' => 'SO-1039', 'customer' => 'Tailspin Yard', 'tons' => 1.6, 'due' => '2027-01-08', 'state' => 'late'],
        ['id' => 'SO-1038', 'customer' => 'Fabrikam Power', 'tons' => 18.9, 'due' => '2027-01-28', 'state' => 'open'],
        ['id' => 'SO-1037', 'customer' => 'Acme Refinery', 'tons' => 3.1, 'due' => '2027-01-05', 'state' => 'late'],
        ['id' => 'SO-1036', 'customer' => 'Northwind Foods', 'tons' => 5.6, 'due' => '2027-01-04', 'state' => 'sent'],
        ['id' => 'SO-1035', 'customer' => 'Contoso Water', 'tons' => 22.0, 'due' => '2026-12-30', 'state' => 'sent'],
        ['id' => 'SO-1034', 'customer' => 'Tailspin Yard', 'tons' => 2.4, 'due' => '2026-12-29', 'state' => 'sent'],
        ['id' => 'SO-1033', 'customer' => 'Fabrikam Power', 'tons' => 9.7, 'due' => '2026-12-28', 'state' => 'sent'],
        ['id' => 'SO-1032', 'customer' => 'Acme Refinery', 'tons' => 14.2, 'due' => '2026-12-22', 'state' => 'sent'],
        ['id' => 'SO-1031', 'customer' => 'Northwind Foods', 'tons' => 0.8, 'due' => '2026-12-21', 'state' => 'sent'],
        ['id' => 'SO-1030', 'customer' => 'Contoso Water', 'tons' => 6.5, 'due' => '2026-12-18', 'state' => 'sent'],
        ['id' => 'SO-1029', 'customer' => 'Fabrikam Power', 'tons' => 11.3, 'due' => '2026-12-17', 'state' => 'sent'],
    ];
}
function new_order(array $orders, array $form): array
{
    $last = max(1000, ...array_map(static fn($o) => (int) substr($o['id'], 3), $orders));
    return [
        'id' => 'SO-' . ($last + 1),
        'customer' => $form['customer'],
        'tons' => (float) $form['tons'],
        'due' => date('Y-m-d', strtotime('+14 days')),
        'state' => 'open',
    ];
}
/** What is wrong, by the name of the field. An empty list is good. */
function check_order(array $form): array
{
    $tons = filter_var($form['tons'] ?? '', FILTER_VALIDATE_FLOAT);
    return array_filter([
        'customer' => ($form['customer'] ?? '') === '' ? 'Write who it is for' : null,
        'tons' => $tons === false || $tons < 0.1 || $tons > 500 ? 'Write a number between 0.1 and 500' : null,
    ]);
}
function check_customer(array $form): array
{
    return array_filter([
        'company' => ($form['company'] ?? '') === '' ? 'Write the name of the company' : null,
        'mail' => filter_var($form['mail'] ?? '', FILTER_VALIDATE_EMAIL) ? null : 'Write a mail address with an @ in it',
        'terms' => array_key_exists($form['terms'] ?? '', TERMS) ? null : 'Choose when they pay',
    ]);
}
// How a line of the table looks
function order_number(array $o): pd\Html
{
    return pd\tag('b', [], $o['id']);
}
function order_tons(array $o): string
{
    return number_format($o['tons'], 1, '.', '');
}
function order_due(array $o): string
{
    return date('j M Y', strtotime($o['due']));
}
function order_state(array $o): pd\Html
{
    [$word, $colour] = STATES[$o['state']];
    return pd\badge($word, $colour, dot: true);
}
/** A cell that begins with = or @ would be a formula in Excel. */
function csv_cell(string $text): string
{
    return preg_match('/^[=+\-@\t\r]/', $text) ? "'$text" : $text;
}
if (basename((string) $_SERVER['SCRIPT_FILENAME']) === 'orders.php') {
    session_start(['read_and_close' => true]);
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="orders.csv"');
    $out = fopen('php://output', 'w');
    foreach ($_SESSION['orders'] ?? first_orders() as $o) {
        fputcsv($out, array_map(static fn($v) => csv_cell((string) $v), array_values($o)), escape: '');
    }
}
