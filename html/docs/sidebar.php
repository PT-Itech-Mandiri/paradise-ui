<?= pd\shell(
    pd\sidebar([
        'Work' => [
            pd\sidebar_item('Orders', '#orders', 'package', current: true, badge: 2),
            pd\sidebar_item('Customers', '#customers', 'users'),
        ],
        'Office' => [pd\sidebar_item('Settings', '#settings', 'settings')],
    ], header: pd\html('<b>My company</b>')),
    [
        pd\top_bar(pd\sidebar_button(), pd\html('<b>Orders</b>')),
        pd\html('<main style="padding: 1.5rem">The page</main>'),
    ],
) ?>
