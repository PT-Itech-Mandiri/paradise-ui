<div class="pd-actions">
  <?= pd\segmented_control('unit', 'Show by', ['day' => 'Day', 'week' => 'Week', 'month' => 'Month'], 'week') ?>
  <?= pd\segmented_control('view', 'Show as', [
      'list' => ['label' => 'List', 'icon' => 'list', 'iconOnly' => true],
      'grid' => ['label' => 'Grid', 'icon' => 'layout-grid', 'iconOnly' => true],
  ], 'list') ?>
</div>
