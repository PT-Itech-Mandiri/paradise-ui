<form method="get" style="display: grid; gap: 1rem; width: 100%; max-width: 28rem">
  <?= pd\input('title', 'Title (change it to see the bar)', 'Weekly summary', id: 'summary-title') ?>
  <?= pd\save_bar(watch: true) ?>
</form>
