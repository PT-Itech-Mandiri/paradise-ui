{{-- One filter that is on. field="filter[]" sends it with a form. href removes it on the server instead of in the page. --}}
@props(['name', 'value', 'field' => null, 'href' => null])
<span {{ $attributes->class('pd-tag pd-filter-chip') }} data-filter-name="{{ $name }}" data-filter-value="{{ $value }}">
    <span>{{ $name }}: {{ $value }}</span>
    @if ($href)
        <a class="pd-tag-remove" href="{{ $href }}" aria-label="Remove filter {{ $name }}: {{ $value }}"><x-pd.icon name="x" /></a>
    @else
        <button class="pd-tag-remove" type="button" aria-label="Remove filter {{ $name }}: {{ $value }}"><x-pd.icon name="x" /></button>
    @endif
    @if ($field)<input type="hidden" name="{{ $field }}" value="{{ $name }}:{{ $value }}">@endif
</span>
