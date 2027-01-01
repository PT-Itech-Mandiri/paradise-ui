{{--
  <x-pd.file-item name="stock.xlsx" :size="96000" :progress="62" remove />
  progress below 100 shows a line. remove draws a cross that takes the line away and fires pd:dismiss; with
  wire:click on the slot "action" you can do it on the server instead.
--}}
@props(['name', 'size' => null, 'note' => null, 'progress' => null, 'error' => null, 'remove' => false, 'href' => null, 'action' => null])
@php
    [$kind, $picture] = match (true) {
        (bool) preg_match('/\.pdf$/i', $name) => ['pdf', 'file-type-pdf'],
        (bool) preg_match('/\.(xlsx?|csv)$/i', $name) => ['sheet', 'file-spreadsheet'],
        (bool) preg_match('/\.(png|jpe?g|webp|gif|svg)$/i', $name) => ['image', 'photo'],
        (bool) preg_match('/\.(zip|rar|7z)$/i', $name) => ['zip', 'file-zip'],
        (bool) preg_match('/\.(docx?|txt|md)$/i', $name) => ['text', 'file-text'],
        default => [null, 'file'],
    };
    $bytes = $size === null ? null : ($size < 1000 ? "$size B" : ($size < 1000000 ? round($size / 1000).' KB' : number_format($size / 1000000, 1, '.', '').' MB'));
    $busy = $progress !== null && $progress < 100 && $error === null;
    $under = $busy ? round($progress).'% of '.($bytes ?? 'file') : ($error ?? implode(' · ', array_filter([$bytes, $note])));
    // Files often differ at the end, so a long name is cut before it.
    $long = mb_strlen($name) >= 28;
@endphp
<div {{ $attributes->class('pd-file-item')->merge(array_filter(['data-kind' => $kind])) }} @if ($error !== null) data-error @endif>
    <x-pd.icon :name="$picture" />
    <div class="pd-file-item-body">
        <{{ $href === null ? 'p' : 'a' }} class="pd-file-item-name" @if ($href !== null) href="{{ $href }}" download @endif>
            @if ($long)<span class="pd-file-item-split" title="{{ $name }}"><span>{{ mb_substr($name, 0, -14) }}</span><span>{{ mb_substr($name, -14) }}</span></span>@else{{ $name }}@endif
        </{{ $href === null ? 'p' : 'a' }}>
        <p class="pd-file-item-under">{{ $under }}</p>
    </div>
    {{ $action }}
    @if ($remove)
        <x-pd.icon-button :label="'Remove '.$name" icon="x" size="icon-sm" data-pd-dismiss=".pd-file-item" :tip="false" />
    @endif
    @if ($busy)
        <span class="pd-file-bar" role="progressbar" aria-label="Uploading {{ $name }}" aria-valuenow="{{ $progress }}" aria-valuemin="0" aria-valuemax="100" style="--pd-value: {{ max(0, min(100, $progress)) }}"></span>
    @endif
</div>
