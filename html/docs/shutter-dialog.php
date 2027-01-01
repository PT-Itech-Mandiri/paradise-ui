<?= pd\button('Open bay shutter', commandfor: 'bay', command: 'show-modal') ?>
<?= pd\shutter_dialog(
    'bay',
    'Dispatch gate clearance',
    pd\html('<p>The truck is parked at the west bay with 18 seamless joints loaded.</p>'),
    'Confirm that the mill certificate and packing list are strapped to bundle 14 before lifting the shutter.',
    [
        pd\button('Hold', 'outline', 'sm', commandfor: 'bay', command: 'close'),
        pd\button('Clear bay', size: 'sm', commandfor: 'bay', command: 'close'),
    ],
) ?>
