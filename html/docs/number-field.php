<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  <?= pd\number_field('pieces', 'Pieces', 12, min: 1, max: 99, style: 'width: 10rem') ?>
  <?= pd\number_field('length', 'Length', 6, min: 0, step: 0.5, unit: 'm', style: 'width: 11rem') ?>
</div>
