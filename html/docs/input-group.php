<div style="display: grid; gap: 0.75rem; max-width: 24rem">
  <?= pd\input_group('q', ...['aria-label' => 'Search'], before: pd\icon('search'), type: 'search', placeholder: 'Search orders') ?>
  <?= pd\input_group('load', ...['aria-label' => 'Weight'], value: '12.4', after: 'tons', inputmode: 'decimal') ?>
  <?= pd\input_group('link', ...['aria-label' => 'Address of the order'], value: 'example.com/o/1042', readonly: true, button: pd\icon_button('Copy', 'copy', size: 'icon-sm')) ?>
</div>
