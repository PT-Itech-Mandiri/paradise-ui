<?php $old = ['tons' => '900']; $errors = ['tons' => 'Write a number between 0.1 and 500']; ?>
<div class="pd-form">
  <?= pd\input('company', 'Company', $old['company'] ?? null, $errors['company'] ?? null,
      help: 'As it stands on the invoice', wrong: 'Write the name of the company', required: true, placeholder: 'Acme Refinery') ?>
  <?= pd\input('phone', 'Phone', type: 'tel', optional: true) ?>
  <?= pd\input('tons', 'Weight in tons', $old['tons'] ?? null, $errors['tons'] ?? null, type: 'number') ?>
</div>
