<?= pd\radios('often', 'How often', ['day' => 'Every day', 'week' => 'Every week'], 'week', wrong: 'Choose one', required: true) ?>
<?= pd\choices('transport', 'Transport', [
    'truck' => ['title' => 'By truck', 'text' => 'Two days, to your gate', 'icon' => 'truck'],
    'fetch' => ['title' => 'You fetch it', 'text' => 'From tomorrow, at gate 2', 'icon' => 'package'],
], 'truck') ?>
