{{--
  News that leaves by itself, for the page that comes after a form: @if (session('saved')) <x-pd.toast text="...">Order saved</x-pd.toast> @endif
  From Livewire: $this->dispatch('pd:toast', title: 'Order saved', variant: 'success').
--}}
@props(['variant' => 'success', 'text' => null, 'time' => null])
<div data-pd-toast data-variant="{{ $variant }}" @if ($text) data-text="{{ $text }}" @endif @if ($time) data-time="{{ $time }}" @endif hidden>{{ $slot }}</div>
