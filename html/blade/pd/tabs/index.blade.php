{{--
  <x-pd.tabs id="orders" label="Which orders" :tabs="['all' => 'All', 'late' => 'Late']">
      <x-pd.tabs.panel name="all">...</x-pd.tabs.panel>
      <x-pd.tabs.panel name="late">...</x-pd.tabs.panel>
  </x-pd.tabs>
--}}
@props(['id', 'label', 'tabs', 'selected' => null])
@php $selected ??= array_key_first($tabs); @endphp
<div {{ $attributes->class('pd-tabs') }}>
    <div class="pd-tabs-bar">
        <div class="pd-tabs-list" role="tablist" aria-label="{{ $label }}">
            @foreach ($tabs as $key => $name)
                <button class="pd-tab" type="button" role="tab" id="{{ $id }}-{{ $key }}-tab" aria-controls="{{ $id }}-{{ $key }}" aria-selected="{{ $key === $selected ? 'true' : 'false' }}" tabindex="{{ $key === $selected ? '0' : '-1' }}">{{ $name }}</button>
            @endforeach
        </div>
    </div>
    {{ $slot }}
</div>
