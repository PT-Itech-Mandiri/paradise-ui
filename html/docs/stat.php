<div style="display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr))">
    <?= pd\stat('Sold in December', '1,084', unit: 't', change: 8, note: 'on November', body: pd\sparkline('Rising since September', [771, 831, 789, 899, 938, 1084])) ?>
    <?= pd\stat('Late orders', 6, change: 20, good: false, note: 'on last week') ?>
</div>
