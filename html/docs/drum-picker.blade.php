@php $two = static fn (int $n): string => str_pad((string) $n, 2, '0', STR_PAD_LEFT); @endphp
<x-pd.drum-picker label="Delivery" :value="['day' => 'wed', 'hour' => '09', 'minute' => '30']" :columns="[
    'day' => ['label' => 'Day', 'wide' => true, 'options' => ['mon' => 'Monday', 'tue' => 'Tuesday', 'wed' => 'Wednesday', 'thu' => 'Thursday', 'fri' => 'Friday']],
    'hour' => ['label' => 'Hour', 'options' => array_combine(array_map($two, range(0, 23)), array_map($two, range(0, 23)))],
    'minute' => ['label' => 'Minute', 'options' => ['00' => '00', '15' => '15', '30' => '30', '45' => '45']],
]" />
