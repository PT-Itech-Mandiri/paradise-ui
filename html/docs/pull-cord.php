<div class="pd-actions">
  <?php /* document.addEventListener('pd:pull', (e) => e.detail.wait(fetch('/prices'))) */ ?>
  <?= pd\pull_cord('Fetch new stock', 'Last fetched 08:40') ?>
</div>
