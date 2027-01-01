{{--
  Which columns a table shows, in what order: <x-pd.column-chooser id="cols" for="the-table" :columns="[['id' => 'owner',
  'label' => 'Owner', 'hidden' => false, 'locked' => false]]" />. name="columns[]" sends the shown ones, in order.
--}}
@props(['id', 'columns', 'for' => null, 'label' => 'Columns', 'name' => null, 'disabled' => false])
<div {{ $attributes->class('pd-column-chooser') }} id="{{ $id }}" @if ($for) data-for="{{ $for }}" @endif @if ($disabled) data-disabled @endif>
    <ul aria-label="{{ $label }}">
        @foreach ($columns as $c)
            @php([$locked, $shown, $key] = [! empty($c['locked']), ! empty($c['locked']) || empty($c['hidden']), $id.'-'.$c['id']])
            <li data-column="{{ $c['id'] }}" @if ($locked) data-locked @endif>
                <button class="pd-grip" type="button" aria-label="Move {{ $c['label'] }}" @disabled($disabled)><x-pd.icon name="grip-vertical" /></button>
                <span class="pd-column-line">
                    <input type="checkbox" class="pd-checkbox" id="{{ $key }}" @if ($name) name="{{ $name }}" @endif value="{{ $c['id'] }}" @checked($shown) @disabled($locked || $disabled)>
                    <label for="{{ $key }}">{{ $c['label'] }}</label>
                </span>
                @if ($name && $locked)<input type="hidden" name="{{ $name }}" value="{{ $c['id'] }}">@endif
            </li>
        @endforeach
    </ul>
</div>
