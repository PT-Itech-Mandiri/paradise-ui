<?= pd\toggle_group('Side of the text', [
    pd\toggle_button(null, pressed: true, value: 'left', size: 'sm', icon: 'align-left', label: 'Left'),
    pd\toggle_button(null, value: 'center', size: 'sm', icon: 'align-center', label: 'Middle'),
    pd\toggle_button(null, value: 'right', size: 'sm', icon: 'align-right', label: 'Right'),
]) ?>
