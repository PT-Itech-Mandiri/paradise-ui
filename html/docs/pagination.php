<?php /* Of 287 orders, 25 on a page, this is page 4. */ ?>
<?= pd\pagination(4, 287, fn($p) => "?page=$p", size: 25, noun: 'orders') ?>
