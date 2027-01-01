<?php
$step = static fn(string $id, string $name, string $who) => [
    'id' => $id,
    'name' => $name,
    'body' => pd\tag('span', ['style' => 'display:flex;align-items:center;justify-content:space-between;gap:0.5rem'], [
        pd\tag('span', [], $name),
        pd\badge($who),
    ]),
];
?>
<div style="max-width: 28rem">
  <?= pd\sortable_list('Steps of the job', [
      $step('cut', 'Cut the pipe', 'Saw'),
      $step('bevel', 'Bevel both ends', 'Lathe'),
      $step('weld', 'Weld the flanges', 'Weld'),
      $step('test', 'Pressure test', 'Test'),
      $step('paint', 'Paint and mark', 'Paint'),
      $step('pack', 'Pack on a pallet', 'Yard'),
  ], name: 'steps') ?>
</div>
