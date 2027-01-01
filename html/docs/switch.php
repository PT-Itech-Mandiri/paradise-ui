<?php /* PHP has a word "switch" already, so here it is called toggle. */ ?>
<div class="pd-items">
  <?= pd\toggle('late', 'Tell me when an order is late', checked: true) ?>
  <?= pd\toggle('numbers', 'Send the numbers of the week') ?>
  <?= pd\toggle('owner', 'Only an owner can change this', disabled: true) ?>
</div>
