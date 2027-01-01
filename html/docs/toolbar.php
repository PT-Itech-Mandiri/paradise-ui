<?= pd\toolbar('Letters', [
    pd\toolbar_button(icon: 'bold', label: 'Bold'),
    pd\toolbar_button(icon: 'italic', label: 'Italic'),
    pd\toolbar_button(icon: 'underline', label: 'Underline'),
    pd\toolbar_separator(),
    pd\toolbar_button(icon: 'list', label: 'List'),
    pd\toolbar_button('Link', 'link'),
]) ?>
