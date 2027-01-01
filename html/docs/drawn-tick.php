<div class="pd-actions">
  <?= pd\drawn_tick(true, id: 'saved', style: 'width: 3rem; height: 3rem; color: var(--success)') ?>
  <?= pd\button('Take it away', 'outline', 'sm', ...['data-tick' => 'saved', 'data-on' => 'Take it away', 'data-off' => 'Draw it']) ?>
</div>
