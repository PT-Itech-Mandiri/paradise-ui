<?= pd\filter_bar(
    [pd\filter_chip('Status', 'Open', 'filter[]')],
    pd\filter_add('filters', [
        pd\filter_choice('Status', 'Open', on: true),
        pd\filter_choice('Status', 'Done'),
        pd\filter_choice('Priority', 'High'),
        pd\filter_choice('Owner', 'Me'),
    ]),
    pd\filter_clear(),
    name: 'filter[]',
) ?>
