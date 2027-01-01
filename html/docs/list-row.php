<section class="pd-card" style="max-width: 28rem">
  <?= pd\item_list([
      pd\list_row('SO-1042', 'The north depot', 'box', trailing: pd\badge('On the road', 'info', true), button: true),
      pd\list_row('SO-1043', 'Twelve valves and the bolts that go with them, for the pump house by the river', 'alert-triangle', trailing: '3 days', button: true),
      pd\list_row('Tell me when one is late', 'At eight in the morning', 'circle-check', for: 'tell-late',
          control: pd\html('<input class="pd-switch" type="checkbox" role="switch" id="tell-late" name="tell-late" value="1" checked>')),
  ], 'Orders of today') ?>
</section>
