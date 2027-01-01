<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  <div style="width: 12rem">
    <?= pd\date_picker('deliver', 'Deliver on', '2027-01-14') ?>
  </div>
  <div style="width: 18rem">
    <?= pd\date_range_picker('orders', 'Orders between') ?>
  </div>
</div>
