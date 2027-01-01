<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 0.75rem">
  <?= pd\popover('cols-box', [pd\icon('columns-3'), 'Columns'], pd\tag('div', ['class' => 'pd-popover-text'], pd\column_chooser('cols', [
      ['id' => 'task', 'label' => 'Task', 'locked' => true],
      ['id' => 'owner', 'label' => 'Owner'],
      ['id' => 'due', 'label' => 'Due date'],
      ['id' => 'status', 'label' => 'Status'],
      ['id' => 'notes', 'label' => 'Notes', 'hidden' => true],
  ], for: 'cols-table', name: 'columns[]')), 'Columns', 'start') ?>
  <div class="pd-table-frame">
    <div class="pd-table-box" role="region" aria-label="Tasks" tabindex="0">
      <table class="pd-table" id="cols-table" aria-label="Tasks">
        <thead>
          <tr>
            <th scope="col" data-column="task">Task</th>
            <th scope="col" data-column="owner">Owner</th>
            <th scope="col" data-column="due">Due date</th>
            <th scope="col" data-column="status">Status</th>
            <th scope="col" data-column="notes" hidden>Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td data-column="task">Check the valves</td>
            <td data-column="owner">Ana Example</td>
            <td data-column="due">Monday</td>
            <td data-column="status">Open</td>
            <td data-column="notes" hidden>Second floor</td>
          </tr>
          <tr>
            <td data-column="task">Order gaskets</td>
            <td data-column="owner">Sam Sample</td>
            <td data-column="due">Friday</td>
            <td data-column="status">Done</td>
            <td data-column="notes" hidden></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
