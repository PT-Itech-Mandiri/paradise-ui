<?php
// Quotation: who it is for, what they get and how; the price follows along. Preview it, keep it or send it.
declare(strict_types=1);
require __DIR__ . '/_app.php';
require_once __DIR__ . '/../paradise-play.php';

// Invented. Your server looks the customer up; here the page does it from this list.
const CUSTOMERS = [
    ['Acme Refinery', 'Port Example', '30 days'],
    ['Contoso Water', 'Lake Sample', '45 days'],
    ['Fabrikam Power', 'Mount Demo', '30 days'],
    ['Litware Chemical', 'Port Example', '14 days'],
    ['Northwind Shipyard', 'Bay of Test', '60 days'],
    ['Proseware Mills', 'Mount Demo', 'In advance'],
    ['Tailspin Foods', 'Lake Sample', '30 days'],
];
const SUBJECTS = ['Pipe for the yearly stop', 'Flanges for line 2', 'Valves for the pump house', 'Spare gaskets', 'Steel for the new hall'];
const PAPERS = ['Mill certificate', 'Certificate of origin', 'Packing list', 'Inspection report', 'Paint report', 'Dimension report'];
const GOODS = [
    'pipe-6' => ['label' => 'Seamless pipe 6 in, SCH 40', 'unit' => 'm', 'price' => 58],
    'flange-4' => ['label' => 'Weld neck flange 4 in, 150#', 'unit' => 'pcs', 'price' => 41],
    'elbow-6' => ['label' => 'Elbow 90, 6 in, long radius', 'unit' => 'pcs', 'price' => 36],
    'valve-8' => ['label' => 'Butterfly valve 8 in', 'unit' => 'pcs', 'price' => 312],
    'gasket-6' => ['label' => 'Spiral gasket 6 in', 'unit' => 'pcs', 'price' => 7],
];
const LINES = [['pipe-6', 240], ['elbow-6', 24]];
const LESS = 5;

function money(int|float $n): string
{
    return '$' . number_format($n);
}

/** One line of goods. The page copies the last of these for a new one. */
function line(string|int $key, string $goods, int $count, bool $only = false): pd\Html
{
    $g = GOODS[$goods];
    return pd\tag('div', ['class' => 'qt-line'], [
        pd\select('goods[]', array_map(static fn(array $x) => $x['label'], GOODS), ...['value' => $goods, 'id' => "goods-$key", 'aria-label' => 'Goods']),
        pd\number_field('count[]', ...['value' => $count, 'min' => 1, 'unit' => $g['unit'], 'id' => "count-$key", 'aria-label' => 'How many', 'class' => 'qt-count']),
        pd\tag('div', ['class' => 'qt-sum'], money($count * $g['price'])),
        pd\icon_button("Remove {$g['label']}", 'trash', class: 'qt-remove', disabled: $only),
    ]);
}

$sum = array_sum(array_map(static fn(array $l) => $l[1] * GOODS[$l[0]]['price'], LINES));
$total = (int) round($sum * (1 - LESS / 100));
$lines = [];
foreach (LINES as $i => [$goods, $count]) {
    $lines[] = line($i + 1, $goods, $count);
}

$head = screen\heading('New quotation', pd\menubar('Quotation', [
    pd\menubar_menu('qt-file', 'File', [
        pd\menu_item('Keep draft', keys: 'Ctrl S'),
        pd\menu_item('Start from an older one'),
        pd\menu_line(),
        pd\menu_item('Throw away', danger: true),
    ]),
    pd\menubar_menu('qt-edit', 'Edit', [pd\menu_item('Undo', keys: 'Ctrl Z'), pd\menu_item('Redo', disabled: true)]),
    pd\menubar_menu('qt-view', 'View', [pd\menu_item('As the customer sees it', commandfor: 'qt-preview', command: 'show-modal')]),
], class: 'qt-menubar'), 'QT-339, kept as a draft a minute ago');

$customer = pd\field(
    'customer',
    'Customer',
    pd\tag('div', ['class' => 'qt-customer'], [
        pd\icon('user-search'),
        pd\combobox('customer', ['Fabrikam Power' => ['label' => 'Fabrikam Power', 'note' => 'Mount Demo']], ...['value' => 'Fabrikam Power', 'placeholder' => 'Name or city', 'server' => true, 'empty' => 'No customer with that name', 'required' => true, 'aria-describedby' => 'customer-help']),
    ]),
    'Pays in 30 days',
    wrong: 'Choose a customer',
);

$who = pd\card('For whom', pd\tag('div', ['class' => 'pd-field-group qt-two'], [
    $customer,
    pd\input('contact', 'Contact', 'buying@fabrikam.example', type: 'email', wrong: 'Who gets the quotation?', required: true, placeholder: 'name@example.com'),
    pd\tag('div', ['class' => 'qt-wide'], pd\autocomplete('subject', SUBJECTS, 'Subject', 'Pipe for the yearly stop', 'What is it about?')),
]));

$goods = pd\card('Goods', [
    pd\tag('div', ['class' => 'qt-lines', 'id' => 'qt-lines', 'data-goods' => json_encode(GOODS, JSON_THROW_ON_ERROR)], $lines),
    pd\button('Add a line', 'outline', icon: 'plus', id: 'qt-add', class: 'qt-add'),
], '2 lines', class: 'qt-goods');

$delivery = pd\card('Delivery and papers', [
    pd\tag('div', ['class' => 'pd-field-group qt-two'], [
        pd\date_picker('until', 'Good until', '2027-01-29', min: '2026-12-30'),
        pd\time_field('hour', 'Unload from', '08:30'),
    ]),
    pd\radios('ship', 'Transport', ['ours' => 'Our truck', 'theirs' => 'They fetch it', 'sea' => 'By sea'], 'ours'),
    pd\combobox('papers', PAPERS, 'Papers with the goods', ['Mill certificate', 'Packing list'], 'Choose papers', multiple: true, optional: true),
    pd\tag('div', ['class' => 'pd-field'], [
        pd\tag('label', ['class' => 'pd-label', 'for' => 'qt-note'], ['Remarks', new pd\Html(' <span class="pd-optional">(optional)</span>')]),
        pd\toolbar('Letters', [
            pd\toolbar_button(icon: 'bold', label: 'Bold', pressed: false, id: 'qt-bold'),
            pd\toolbar_button(icon: 'italic', label: 'Italic', pressed: false, id: 'qt-italic'),
            pd\toolbar_separator(),
            pd\toolbar_button(icon: 'list', label: 'List'),
        ]),
        pd\textarea('note', ...['value' => 'End caps on every pipe. The first 120 metres can leave in the first week of January.', 'id' => 'qt-note', 'maxlength' => 600]),
    ]),
    pd\file('files', note: 'PDF, Excel or pictures, up to 20 MB', accept: '.pdf,.xlsx,image/*', multiple: true, max: 20000000, id: 'qt-upload'),
    pd\tag('div', ['class' => 'qt-files', 'id' => 'qt-files'], pd\file_item('asked-by-mail.pdf', 412000, remove: true)),
]);

$row = static fn(string $term, string $id, string $value) => [$term => pd\tag('span', ['id' => $id], $value)];
$price = pd\card('Price', [
    pd\slider('Discount', LESS, 'discount', 0, 15, id: 'qt-less'),
    pd\description_list($row('Goods', 'qt-goods', money($sum)) + $row('Discount', 'qt-off', '−' . money($sum - $total)) + $row('Transport', 'qt-way', 'Included')),
    pd\tag('p', ['class' => 'qt-total'], [pd\tag('span', [], 'Total'), pd\tag('output', ['id' => 'qt-total'], money($total))]),
    pd\toggle('remind', 'Remind me after a week', checked: true),
    pd\tag('div', ['class' => 'qt-actions'], [
        pd\button('Send quotation', icon: 'send', type: 'submit'),
        pd\button('Preview', 'outline', icon: 'eye', commandfor: 'qt-preview', command: 'show-modal'),
        pd\button('Keep draft', 'ghost', icon: 'device-floppy', id: 'qt-keep'),
    ]),
], class: 'qt-price');

$customers = [];
foreach (CUSTOMERS as [$name, $city, $pays]) {
    $customers[] = pd\tag('option', ['value' => $name, 'data-note' => $city, 'data-pays' => $pays], '');
}

$main = [
    $head,
    pd\stepper(['Asked', 'Price', 'Sent', 'Answer'], 1, back: true, id: 'qt-steps'),
    pd\form(
        pd\tag('div', ['class' => 'qt-grid'], [pd\tag('div', ['class' => 'qt-main'], [$who, $goods, $delivery]), $price]),
        ...['id' => 'qt-form'],
    ),
    pd\tag('datalist', ['id' => 'qt-customers'], $customers),
    pd\tag('template', ['id' => 'qt-line'], line('new', 'gasket-6', 10)),
    pd\tag('template', ['id' => 'qt-file-line'], pd\file_item('file.pdf', 0, progress: 0, remove: true)),
    pd\dialog('qt-preview', 'Quotation QT-339', pd\tag('dl', ['class' => 'pd-description-list', 'id' => 'qt-summary'], ''), 'As Fabrikam Power gets it.', pd\dialog_close('qt-preview', 'Back to the form')),
    pd\dialog('qt-sent', 'Sent', pd\empty_state('The quotation is on its way', 'You hear from us when Fabrikam Power opens it.', pd\dialog_close('qt-sent', 'Done', 'default'), 'packed'), size: 'sm'),
];

echo screen\page('quotation', 'New quotation', screen\frame('quotation', ['Home' => 'dashboard', 'Quotations' => 'quotation', 'New' => null], $main), play: true);
