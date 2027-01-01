<?php
$colours = ['#3f6b4f', '#6b4a6e', '#b4552f', '#2f5d8a', '#8a7a2f', '#455a64'];
/** Drawings with a number, so the example needs no files. */
$items = array_map(static fn(int $i) => [
    'src' => 'data:image/svg+xml,' . rawurlencode(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='" . $colours[$i % 6] . "'/><circle cx='" . (110 + ($i % 3) * 90) . "' cy='150' r='70' fill='#f2c14e'/><text x='200' y='330' font-family='sans-serif' font-size='80' text-anchor='middle' fill='#f4efe6'>" . ($i + 1) . "</text></svg>",
    ),
    'alt' => 'drawing ' . ($i + 1),
    'name' => 'drawing-' . ($i + 1) . '.svg',
    'caption' => 'Drawing ' . ($i + 1) . ': a sun over a plain ground.',
], range(0, 13));
?>
<?= pd\gallery('Drawings', $items, size: 8, noun: 'drawings', id: 'drawings', style: 'max-width: 36rem') ?>
