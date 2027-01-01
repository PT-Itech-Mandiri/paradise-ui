<div class="pd-stack">
  <?= pd\alert('The yard is closed on Friday', 'Orders for that day go out on Monday.', dismiss: true) ?>
  <?= pd\alert('Order saved', variant: 'success') ?>
  <?= pd\alert('Two orders are late and wait for you', 'The customers have not been told.', 'warning', pd\button('Show them', 'outline', 'sm')) ?>
  <?= pd\alert('The price list could not be read', variant: 'destructive') ?>
</div>
