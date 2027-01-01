{{--
  <x-pd.chat-composer action="/messages" />
  Posts "message" and "files[]". With Livewire: <x-pd.chat-composer wire:submit="send" /> and reset the form when it is taken.
  The slot "actions" stands beside the key that adds files.
--}}
@props(['name' => 'message', 'files' => 'files[]', 'value' => '', 'label' => 'Message', 'placeholder' => 'Write a message', 'accept' => null, 'attach' => true, 'actions' => null, 'disabled' => false])
<form {{ $attributes->whereDoesntStartWith('wire:model')->class('pd-chat-composer')->merge(['aria-label' => $label, 'method' => 'post'] + ($attach ? ['enctype' => 'multipart/form-data'] : [])) }}>
    @if ($attributes->has('action'))@csrf @endif
    @if ($attach)<div class="pd-chat-files" role="group" aria-label="Attachments" wire:ignore></div>@endif
    <textarea class="pd-textarea" name="{{ $name }}" rows="1" aria-label="{{ $label }}" placeholder="{{ $placeholder }}" {{ $attributes->whereStartsWith('wire:model') }} @disabled($disabled)>
{{ $value }}</textarea>
    <div class="pd-chat-tools">
        @if ($attach)
            <input type="file" name="{{ $files }}" multiple aria-label="Files" @if ($accept) accept="{{ $accept }}" @endif @disabled($disabled) />
            <x-pd.icon-button label="Attach files" icon="paperclip" class="pd-chat-attach" :disabled="$disabled" :tip="false" />
        @endif
        {{ $actions }}
        <p class="pd-chat-status" role="status"></p>
        <x-pd.button type="submit" class="pd-chat-send" icon="send-2" :disabled="$disabled">Send</x-pd.button>
    </div>
</form>
