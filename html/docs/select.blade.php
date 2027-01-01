<x-pd.select name="payment" label="Payment" placeholder="Choose one" wrong="Choose when they pay" required :options="[
    '30' => '30 days',
    '45' => '45 days',
    '0' => ['label' => 'In advance', 'note' => '2% less'],
]" />
