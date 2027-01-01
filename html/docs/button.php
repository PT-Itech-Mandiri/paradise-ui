<div class="pd-actions">
  <?= pd\button('Save order', type: 'submit') ?>
  <?= pd\button('Download', 'outline', icon: 'download') ?>
  <?= pd\button('Cancel', 'ghost') ?>
  <?= pd\button('Delete', 'destructive') ?>
  <?= pd\button('All orders', 'secondary', href: '#orders') ?>
  <?= pd\button('Saving', loading: true) ?>
</div>
