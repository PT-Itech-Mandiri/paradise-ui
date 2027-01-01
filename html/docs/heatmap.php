<?php
// A made up year of reading: busy in spring, two weeks away in August, little on Sundays.
$days = [];
for ($i = 0; $i < 371; $i++) {
    $day = (new DateTimeImmutable('2026-11-18'))->modify("-$i days");
    $month = (int) $day->format('n');
    $date = (int) $day->format('j');
    $mood = 5 + 4 * sin($month / 12 * M_PI * 2) + (($i * 53) % 29) / 14 * 7 - 7 - ($day->format('w') === '0' ? 5 : 0);
    $days[$day->format('Y-m-d')] = $month === 8 && $date > 3 && $date < 18 ? 0 : max($i < 9 ? 2 : 0, (int) round($mood));
}
?>
<?= pd\heatmap('Pages read on each day', $days, '2026-11-18', unit: ['page', 'pages']) ?>
