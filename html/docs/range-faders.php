<div class="pd-stack">
  <?= pd\range_faders('Batch weight', [300, 1200], max: 2000, step: 100, counts: [2, 5, 9, 14, 22, 31, 27, 24, 18, 15, 11, 8, 6, 4, 3, 2, 2, 1, 1, 1], format: '{n} kg', names: ['Lowest', 'Highest'], name: 'weight') ?>
</div>
