<div class="pd-card" style="max-width: 42rem">
  <?= pd\editable_table('Count of the warehouse', [
      'item' => 'Item',
      'rack' => ['head' => 'Rack', 'edit' => true],
      'count' => ['head' => 'Count', 'edit' => true, 'type' => 'number', 'align' => 'end'],
      'note' => ['head' => 'Note', 'edit' => true],
  ], [
      ['id' => 'p6', 'item' => 'Pipe 6 in', 'rack' => 'A-04', 'count' => 42, 'note' => 'Bevelled', 'zone' => 'yard'],
      ['id' => 'p2', 'item' => 'Pipe 2 in, 304L', 'rack' => 'A-09', 'count' => 118, 'note' => '', 'zone' => 'yard'],
      ['id' => 'f4', 'item' => 'Flange 4 in', 'rack' => 'C-01', 'count' => 260, 'note' => 'Oiled', 'zone' => 'store'],
      ['id' => 'v8', 'item' => 'Valve 8 in', 'rack' => 'C-07', 'count' => 14, 'note' => 'Crated', 'zone' => 'store'],
      ['id' => 'g6', 'item' => 'Gasket 6 in', 'rack' => 'D-02', 'count' => 900, 'note' => '', 'zone' => 'store'],
  ], groups: ['yard' => 'Yard', 'store' => 'Store'], group: 'zone', name: 'lines') ?>
</div>
