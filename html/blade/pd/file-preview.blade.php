{{--
  <x-pd.file-preview name="notes.md" :src="$url" :size="54" />
  The kind comes from type (the media type), or from the ending of the name. text shows words you already have; without it
  the script fetches them from src.
--}}
@props(['name', 'src', 'type' => null, 'size' => null, 'text' => null])
@php
    // A file may be written into its address; a page that runs may not.
    $src = preg_match('~^(javascript|vbscript):|^data:(?!image/|audio/|video/|application/(pdf|zip|octet-stream)[;,]|text/(plain|markdown|csv)[;,])~i', preg_replace('/[\x00-\x20\x7f]+/', '', $src)) ? '#' : $src;
    $major = explode('/', (string) $type)[0];
    $kind = match (true) {
        in_array($major, ['image', 'video', 'audio'], true) => $major,
        $type === 'application/pdf' => 'pdf',
        (string) $type !== '' => $major === 'text' || preg_match('~[/+](json|xml)$~D', $type) ? 'text' : 'other',
        (bool) preg_match('/\.(png|jpe?g|webp|gif|avif|svg|bmp)$/iD', $name) => 'image',
        (bool) preg_match('/\.(mp4|webm|mov|m4v|ogv)$/iD', $name) => 'video',
        (bool) preg_match('/\.(mp3|wav|ogg|m4a|aac|flac)$/iD', $name) => 'audio',
        (bool) preg_match('/\.pdf$/iD', $name) => 'pdf',
        (bool) preg_match('/\.(txt|md|csv|tsv|json|log|xml|ya?ml|ini|toml)$/iD', $name) => 'text',
        default => 'other',
    };
    $bytes = $size === null ? null : ($size < 1000 ? "$size B" : ($size < 1000000 ? round($size / 1000).' KB' : number_format($size / 1000000, 1, '.', '').' MB'));
    $shown = $text === null ? null : mb_substr($text, 0, 100000);
@endphp
<div {{ $attributes->class('pd-file-preview') }}>
    <div class="pd-file-preview-header">
        <p class="pd-file-preview-name" title="{{ $name }}">{{ $name }}</p>
        @if ($bytes !== null)<span class="pd-file-preview-size">{{ $bytes }}</span>@endif
        <x-pd.button variant="outline" size="sm" icon="download" :href="$src" :download="$name">Download</x-pd.button>
    </div>
    <div class="pd-file-preview-body">
        @if ($kind === 'image')
            <img src="{{ $src }}" alt="{{ $name }}">
        @elseif ($kind === 'video')
            <video src="{{ $src }}" aria-label="{{ $name }}" controls playsinline preload="metadata"></video>
        @elseif ($kind === 'audio')
            <audio src="{{ $src }}" aria-label="{{ $name }}" controls preload="metadata"></audio>
        @elseif ($kind === 'pdf')
            <iframe src="{{ $src }}" title="{{ $name }}"></iframe>
        @elseif ($kind === 'text' && $shown !== null)
<pre class="pd-file-preview-text" tabindex="0" aria-label="{{ $name }}">
{{ $shown }}</pre>
            @if ($shown !== $text)<p class="pd-file-preview-more">Only the beginning is shown.</p>@endif
        @elseif ($kind === 'text')
            <div data-name="{{ $name }}" data-pd-text="{{ $src }}"></div>
        @else
            <div class="pd-file-preview-fallback">
                <x-pd.icon name="file" />
                <p>There is no preview for this kind of file.</p>
                <x-pd.button variant="outline" size="sm" icon="download" :href="$src" :download="$name">Download</x-pd.button>
            </div>
        @endif
    </div>
</div>
