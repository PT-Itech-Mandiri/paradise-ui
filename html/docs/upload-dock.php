<?= pd\upload_dock('uploads', [
    ['id' => 'a', 'name' => 'drawing.pdf', 'status' => 'running', 'progress' => 20],
    ['id' => 'b', 'name' => 'photos.zip', 'status' => 'running', 'note' => 'Packing'],
    ['id' => 'c', 'name' => 'notes.txt', 'status' => 'error', 'error' => 'The connection was lost'],
    ['id' => 'd', 'name' => 'table.csv', 'status' => 'queued'],
], can: ['cancel', 'retry', 'remove']) ?>
