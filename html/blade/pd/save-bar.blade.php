{{--
  <x-pd.save-bar state="unsaved" /> shows what you say: clean, unsaved, saving, saved, failed. <x-pd.save-bar watch /> inside a
  form follows its fields by itself.
--}}
@props(['state' => null, 'watch' => false, 'discard' => true, 'messages' => [], 'saveLabel' => 'Save', 'retryLabel' => 'Try again', 'discardLabel' => 'Discard'])
@php
    $state ??= $watch ? null : 'clean';
    $said = ($state === null || $state === 'clean') ? '' : ($messages[$state] ?? [
        'unsaved' => 'You have unsaved changes',
        'saving' => 'Saving',
        'saved' => 'Saved',
        'failed' => 'Could not save. Your changes are still here',
    ][$state] ?? '');
    $icon = ['failed' => 'alert-triangle', 'saved' => 'check'][$state ?? ''] ?? null;
    $busy = $state === 'saving' || $state === 'saved';
@endphp
<div {{ $attributes->class('pd-save-bar') }} @if ($state) data-state="{{ $state }}" @endif @if ($watch) data-watch="{{ is_string($watch) ? $watch : '' }}" @endif @foreach (['unsaved', 'saving', 'saved', 'failed'] as $key) @isset($messages[$key]) data-{{ $key }}="{{ $messages[$key] }}" @endisset @endforeach>
    <div class="pd-save-bar-box">
        <p class="pd-save-bar-text" aria-hidden="true">@if ($icon)<x-pd.icon :name="$icon" />@endif<span>{{ $said }}</span></p>
        <div class="pd-save-bar-buttons">
            @if ($discard)<button class="pd-button pd-discard" type="{{ $watch ? 'reset' : 'button' }}" data-variant="ghost" @disabled($busy)>{{ $discardLabel }}</button>@endif
            <button class="pd-button pd-save" type="{{ $watch ? 'submit' : 'button' }}" data-retry="{{ $retryLabel }}" data-label="{{ $saveLabel }}" @if ($state === 'saving') aria-busy="true" @endif @if ($state === 'saved') data-state="done" @endif>{{ $state === 'failed' ? $retryLabel : $saveLabel }}</button>
        </div>
    </div>
    <span class="pd-sr-only" role="status">{{ $said }}</span>
</div>
