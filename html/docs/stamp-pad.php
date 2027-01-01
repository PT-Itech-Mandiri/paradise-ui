<div style="display: flex; justify-content: center">
  <?= pd\stamp_pad('Quotation Q-2211', [
      ['value' => 'yes', 'label' => 'Approve', 'mark' => 'Approved', 'tone' => 'teal'],
      ['value' => 'no', 'label' => 'Reject', 'mark' => 'Rejected', 'tone' => 'red'],
  ], name: 'answer', by: 'Front desk', on: '14 Jan 2027') ?>
</div>
