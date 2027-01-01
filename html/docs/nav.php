<?= pd\nav([
    'Home' => '#home',
    'Goods' => [
        pd\nav_card('Pipe', '#pipe', 'Seamless and welded, from 2 to 24 in', 'package'),
        pd\nav_card('Fittings', '#fittings', 'Elbows, tees and flanges', 'settings'),
    ],
    'Help' => [pd\nav_card('Write to us', '#write', 'An answer within one working day', 'mail')],
    'Prices' => '#prices',
], current: '#home') ?>
