<div>
  <?= pd\chat_bubble('Acme Refinery', '10:02', 'Where is our pipe?') ?>
  <?= pd\chat_bubble('You', '10:05', 'On truck 7. It is with you before noon.', mine: true, state: 'read') ?>
  <?= pd\chat_bubble('You', '10:06', '36 pipes, 12.4 tons.', mine: true, first: false, state: 'sent') ?>
  <?= pd\chat_typing('Acme Refinery') ?>
</div>
