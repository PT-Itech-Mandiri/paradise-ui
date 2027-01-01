<?php
$drawing = 'data:image/svg+xml,' . rawurlencode("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'><rect width='640' height='360' fill='#2f5d8a'/><circle cx='320' cy='180' r='100' fill='#f2c14e'/></svg>");
$notes = "# Notes\n\n- Text is shown as it is.\n- Long lines wrap.\n";
?>
<div style="display: grid; gap: 0.75rem; width: 100%; max-width: 32rem">
  <?= pd\file_preview('sun.svg', $drawing) ?>
  <?= pd\file_preview('notes.md', 'data:text/markdown,' . rawurlencode($notes), size: strlen($notes), text: $notes) ?>
  <?= pd\file_preview('parts.zip', 'data:application/zip;base64,UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==', size: 22) ?>
</div>
