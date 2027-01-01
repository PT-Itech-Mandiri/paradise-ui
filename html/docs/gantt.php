<?= pd\gantt('Plan of the release', [
    ['id' => 'plan', 'name' => 'Plan the work', 'start' => '2027-01-06', 'end' => '2027-01-09', 'tone' => 'success'],
    ['id' => 'draw', 'name' => 'Draw the screens', 'start' => '2027-01-10', 'end' => '2027-01-15'],
    ['id' => 'build', 'name' => 'Build it', 'start' => '2027-01-14', 'end' => '2027-01-24'],
    ['id' => 'test', 'name' => 'Test on slow machines', 'start' => '2027-01-22', 'end' => '2027-01-27', 'tone' => 'warning'],
    ['id' => 'ship', 'name' => 'Ship', 'start' => '2027-01-28', 'end' => '2027-01-28', 'tone' => 'info'],
], today: '2027-01-12', name: 'plan') ?>
