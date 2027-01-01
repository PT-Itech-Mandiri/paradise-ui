{{-- Drums for a time, a date or a size. Each is a <select> named after its column, so it is sent with a form. --}}
@props(['label', 'columns', 'value' => [], 'disabled' => false])
<div {{ $attributes->class('pd-drums pd-housing pd-plate')->merge(['role' => 'group', 'aria-label' => $label]) }}>
    @foreach ($columns as $name => $c)
        <div class="pd-drum-col">
            <span class="pd-drum-label" aria-hidden="true">{{ $c['label'] }}</span>
            <div class="pd-drum pd-ring pd-hand" @if ($c['wide'] ?? false) data-wide @endif>
                <select name="{{ $name }}" aria-label="{{ $c['label'] }}" @disabled($disabled)>
                    @foreach ($c['options'] as $v => $text)
                        <option value="{{ $v }}" @selected((string) $v === (string) old($name, $value[$name] ?? ''))>{{ $text }}</option>
                    @endforeach
                </select>
            </div>
        </div>
    @endforeach
    <span class="pd-drum-marks" aria-hidden="true"><span></span><span></span></span>
</div>
