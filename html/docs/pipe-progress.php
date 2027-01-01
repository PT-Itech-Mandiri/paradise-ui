<div class="pd-stack">
  <?= pd\pipe_progress('Hydrotest fill', 72) ?>
  <?php /* null: nobody knows how long it takes. */ ?>
  <?= pd\pipe_progress('Line 2 transfer', null, tone: 'yellow') ?>
</div>
