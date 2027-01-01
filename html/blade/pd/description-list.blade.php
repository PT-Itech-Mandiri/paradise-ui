{{-- Facts with their names: <x-pd.description-list :items="['Class' => '150#']" :columns="2" />. An empty value shows as a dash. --}}
@props(['items' => [], 'columns' => 1])
<dl {{ $attributes->class('pd-description-list')->merge($columns > 1 ? ['data-columns' => min(3, $columns)] : []) }}>
    @foreach ($items as $term => $value)
        <div><dt>{{ $term }}</dt><dd>{{ $value }}</dd></div>
    @endforeach
    {{ $slot }}
</dl>
