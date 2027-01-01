<div style="height: 14rem; max-width: 36rem; overflow: hidden; border: 1px solid var(--edge); border-radius: var(--r-field); background: var(--card)">
  <?= pd\resizable([
      ['body' => pd\tag('div', ['style' => 'padding:1rem'], 'Orders'), 'size' => 35, 'min' => 20],
      ['body' => pd\tag('div', ['style' => 'padding:1rem'], 'The order that is open'), 'min' => 30],
  ]) ?>
</div>
