<?php
declare(strict_types=1);

require __DIR__ . '/paradise.php';
require __DIR__ . '/orders.php';

session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Lax']);
$_SESSION['token'] ??= bin2hex(random_bytes(16));
$_SESSION['orders'] ??= first_orders();

$errors = $old = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!hash_equals($_SESSION['token'], (string) ($_POST['token'] ?? ''))) {
        http_response_code(419);
        exit('This page was open for too long. Load it again.');
    }
    // Only text comes from a form here. A list in its place counts as empty.
    $old = array_map(static fn($v) => is_string($v) ? trim($v) : '', $_POST);
    $errors = match ($old['form'] ?? '') {
        'order' => check_order($old),
        'customer' => check_customer($old),
        'clear' => [],
        default => ['form' => 'Unknown'],
    };
    if (!$errors) {
        if ($old['form'] === 'order') {
            array_unshift($_SESSION['orders'], new_order($_SESSION['orders'], $old));
        }
        if ($old['form'] === 'clear') {
            $_SESSION['orders'] = array_values(array_filter($_SESSION['orders'], static fn($o) => $o['state'] !== 'sent'));
        }
        $_SESSION['saved'] = match ($old['form']) {
            'order' => 'Order saved',
            'customer' => 'Customer saved',
            default => 'Sent orders removed',
        };
        // Go on with a fresh page, so loading it again does not send the form again.
        header('Location: ' . strtok($_SERVER['REQUEST_URI'], '?'), true, 303);
        exit;
    }
    http_response_code(422);
}
$sent = $old['form'] ?? null;
$orders = $_SESSION['orders'];
$token = pd\input('token', value: $_SESSION['token'], type: 'hidden', id: 'token');
$of = static fn(string $form, string $name) => $sent === $form ? $old[$name] ?? null : null;
$wrong = static fn(string $form, string $name) => $sent === $form ? $errors[$name] ?? null : null;

const COLUMNS = [
    'id' => ['head' => 'Order', 'cell' => 'order_number'],
    'customer' => 'Customer',
    'tons' => ['head' => 'Tons', 'align' => 'end', 'cell' => 'order_tons'],
    'due' => ['head' => 'Due', 'cell' => 'order_due'],
    'state' => ['head' => 'State', 'cell' => 'order_state'],
];
/** A table and, once there is more than one page, the numbers under it. Each list has a page of its own: ?all=2. */
const SIZE = 6;
$list = static function (string $tab, ?string $state = null) use ($orders): array {
    $all = $state === null ? $orders : array_values(array_filter($orders, static fn($o) => $o['state'] === $state));
    $page = max(1, min((int) ceil(count($all) / SIZE), (int) filter_var($_GET[$tab] ?? 1, FILTER_VALIDATE_INT)));
    return [
        pd\table('Orders', COLUMNS, array_slice($all, ($page - 1) * SIZE, SIZE)),
        count($all) > SIZE
            ? pd\pagination($page, count($all), static fn(int $p) => "?$tab=$p", SIZE, 'orders', class: 'pages')
            : null,
    ];
};
$saved = $_SESSION['saved'] ?? null;
unset($_SESSION['saved']);
$styles = ['lobby' => 'Lobby', 'steel' => 'Steel', 'outline' => 'Outline', 'pop' => 'Pop', 'console' => 'Console', 'linen' => 'Linen', 'foundry' => 'Foundry', 'brand' => 'Brand'];
?>
<!doctype html>
<html lang="en"{{dark}} data-style="{{style}}" data-accent="{{accent}}"{{densityAttr}}>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Orders</title>
    <?= pd\head('paradise') ?>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <header class="pd-top-bar">
      <b class="brand">{{title}}</b>
      <span class="pd-space"></span>
      <?= pd\select('style', $styles, ...['data-pd-look' => 'style', 'aria-label' => 'Style'], size: 'sm', class: 'look') ?>
      <?= pd\icon_button('Dark', 'mode', ...['data-pd-look' => 'mode'], size: 'icon-sm') ?>
    </header>

    <main class="page">
      <div class="pd-page-header">
        <div>
          <h1 class="pd-page-title">Orders</h1>
          <p class="pd-page-note">Invented for this example</p>
        </div>
        <div class="pd-actions">
          <?= pd\menu('actions', 'Actions', [
              pd\menu_item('Print the list', 'printer', 'Ctrl P', id: 'print'),
              pd\menu_item('Download as CSV', 'download', href: 'orders.php?csv', download: true),
              pd\menu_line(),
              pd\menu_item('Remove sent orders', 'trash', danger: true, type: 'submit', form: 'clear'),
          ]) ?>
          <?= pd\button('New order', icon: 'plus', commandfor: 'new-order', command: 'show-modal') ?>
        </div>
      </div>
      <form id="clear" method="post" hidden><?= $token ?><input type="hidden" name="form" value="clear"></form>

      <div class="columns">
        <?= pd\card(
            'Latest orders',
            pd\tabs('orders', 'Which orders', [
                'all' => ['All', $list('all')],
                'open' => ['Open', $list('open', 'open')],
                'late' => ['Late', $list('late', 'late')],
            ], array_key_first(array_intersect_key($_GET, ['all' => 1, 'open' => 1, 'late' => 1])), class: 'orders'),
            text: sprintf('%d orders, %.1f tons', count($orders), array_sum(array_column($orders, 'tons'))),
            flush: true,
        ) ?>

        <?= pd\card(
            'New customer',
            pd\tag('div', ['class' => 'fields'], [
                $token,
                pd\html('<input type="hidden" name="form" value="customer">'),
                pd\input('company', 'Company', $of('customer', 'company'), $wrong('customer', 'company'), autocomplete: 'organization'),
                pd\input('mail', 'Mail', $of('customer', 'mail'), $wrong('customer', 'mail'), 'Invoices go here', type: 'email', placeholder: 'name@example.com'),
                pd\select('terms', TERMS, 'Payment', $of('customer', 'terms'), 'Choose one', $wrong('customer', 'terms')),
            ]),
            footer: [
                pd\html('<span class="pd-space"></span>'),
                pd\button('Clear', 'ghost', href: './'),
                pd\button('Save customer', type: 'submit'),
            ],
            as: 'form',
            method: 'post',
            novalidate: true,
        ) ?>
      </div>
    </main>

    <?= pd\dialog(
        'new-order',
        'New order',
        pd\tag('div', ['class' => 'fields'], [
            $token,
            pd\html('<input type="hidden" name="form" value="order">'),
            pd\input('customer', 'Customer', $of('order', 'customer'), $wrong('order', 'customer'), wrong: 'Write who it is for', reserve: true, required: true, autocomplete: 'off'),
            pd\input('tons', 'Weight in tons', $of('order', 'tons'), $wrong('order', 'tons'), wrong: 'Write a number between 0.1 and 500', reserve: true, type: 'number', required: true, min: '0.1', max: '500', step: '0.1'),
        ]),
        text: 'It is due in two weeks. You can change that later.',
        footer: [pd\dialog_close('new-order'), pd\button('Save order', type: 'submit')],
        form: ['method' => 'post'],
        open: $sent === 'order',
    ) ?>
    <?= $saved === null ? '' : pd\toast($saved) ?>
    <script>
      document.getElementById("print").addEventListener("click", () => print());
    </script>
  </body>
</html>
