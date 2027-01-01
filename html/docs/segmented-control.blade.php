<div class="pd-actions">
  <x-pd.segmented-control name="unit" label="Show by" value="week" :options="['day' => 'Day', 'week' => 'Week', 'month' => 'Month']" />
  <x-pd.segmented-control name="view" label="Show as" value="list" :options="[
      'list' => ['label' => 'List', 'icon' => 'list', 'iconOnly' => true],
      'grid' => ['label' => 'Grid', 'icon' => 'layout-grid', 'iconOnly' => true],
  ]" />
</div>
