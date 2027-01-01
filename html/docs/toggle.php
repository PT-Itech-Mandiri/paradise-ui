<div style="display: flex; align-items: center; gap: 0.75rem">
  <?= pd\toggle_button(null, pressed: true, icon: 'bold', label: 'Bold') ?>
  <?= pd\toggle_button('Keep in my list', icon: 'heart') ?>
  <?= pd\toggle_button('Off', disabled: true) ?>
</div>
