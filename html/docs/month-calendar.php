<div style="max-width: 48rem">
  <?= pd\month_calendar([
      ['id' => 1, 'title' => 'Planning', 'date' => '2027-01-12'],
      ['id' => 2, 'title' => 'Review', 'date' => '2027-01-12', 'tone' => 'info'],
      ['id' => 3, 'title' => 'Release', 'date' => '2027-01-12', 'tone' => 'success'],
      ['id' => 4, 'title' => 'Backup check', 'date' => '2027-01-12', 'tone' => 'warning'],
      ['id' => 5, 'title' => 'Workshop', 'date' => '2027-01-15', 'end' => '2027-01-17', 'tone' => 'info'],
      ['id' => 6, 'title' => 'Deadline', 'date' => '2027-01-21', 'tone' => 'destructive'],
  ], month: '2027-01', today: '2027-01-12') ?>
</div>
