<x-pd.breaker-panel label="Automatic jobs" :main="true" mainLabel="All jobs" mainNote="Off for a stocktake" :breakers="[
    ['id' => 'prices', 'label' => 'Stock list', 'note' => 'Every hour', 'on' => true],
    ['id' => 'bank', 'label' => 'Bank statements', 'on' => true, 'tripped' => 'password changed'],
    ['id' => 'mail', 'label' => 'Morning report', 'note' => 'Mondays to Fridays, 07:00'],
]" />
