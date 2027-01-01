<?= pd\drawer_stack('Order SO-1042', [
    ['id' => 'lines', 'label' => 'Lines', 'note' => '12 items', 'body' => pd\html('<p>Twelve lines, all in stock. The heaviest box weighs 18 kg.</p>')],
    ['id' => 'papers', 'label' => 'Papers', 'note' => '3 files', 'body' => pd\html('<p>Invoice, packing list and certificate of origin. All three are signed.</p>')],
    ['id' => 'notes', 'label' => 'Notes', 'body' => pd\html('<p>Call the gate before arriving. Deliver to dock 4.</p>')],
], 'papers', id: 'order') ?>
