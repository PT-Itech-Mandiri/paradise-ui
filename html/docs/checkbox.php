<div class="pd-items">
  <?= pd\checkbox('papers', 'All papers', all: 'papers[]') ?>
  <div class="pd-items" style="padding-left: 1.75rem">
    <?= pd\checkbox('papers[]', 'Mill certificate', 'mill', checked: true) ?>
    <?= pd\checkbox('papers[]', 'Packing list', 'list', help: 'One for each truck') ?>
  </div>
  <?= pd\checkbox('paint', 'Paint report, not for this steel', disabled: true) ?>
</div>
