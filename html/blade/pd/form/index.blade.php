{{--
  <x-pd.form action="/orders">…<x-pd.form.actions>…</x-pd.form.actions></x-pd.form>
  It adds the token. Errors of the server show on the fields by their names, and the script goes to the first wrong one.
--}}
@props(['method' => 'post'])
@php $verb = strtoupper($method); @endphp
<form {{ $attributes->class('pd-form') }} method="{{ $verb === 'GET' ? 'get' : 'post' }}">
    @if ($verb !== 'GET' && ! $attributes->whereStartsWith('wire:submit')->first())
        @csrf
        @if ($verb !== 'POST') @method($verb) @endif
    @endif
    {{ $slot }}
</form>
