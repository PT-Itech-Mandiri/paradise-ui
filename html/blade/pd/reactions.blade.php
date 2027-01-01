{{--
  <x-pd.reactions id="r-1" :reactions="[['emoji' => '👍', 'count' => 4, 'mine' => true]]" />
  Each needs its own id. A press sends pd:change. With name="reaction" the keys post their emoji and the server counts.
--}}
@props(['id', 'reactions' => [], 'choices' => null, 'label' => 'Reactions', 'disabled' => false, 'name' => null])
@php
    $choices ??= ['👍' => 'Thumbs up', '👎' => 'Thumbs down', '✅' => 'Check', '⭐' => 'Star', '🔧' => 'Wrench', '🔥' => 'Fire', '🚀' => 'Rocket', '📌' => 'Pin', '❓' => 'Question', '🎉' => 'Party popper'];
    $mine = collect($reactions)->filter(fn ($r) => $r['mine'] ?? false)->pluck('emoji')->all();
    $send = $name === null ? [] : ['type' => 'submit', 'name' => $name];
@endphp
<div {{ $attributes->class('pd-reactions')->merge(['role' => 'group', 'aria-label' => $label]) }}>
    @foreach ($reactions as $r)
        <x-pd.button variant="outline" size="sm" class="pd-reaction" :value="$r['emoji']" aria-pressed="{{ ($r['mine'] ?? false) ? 'true' : 'false' }}" aria-label="{{ ($choices[$r['emoji']] ?? $r['emoji']).', '.$r['count'] }}" :disabled="$disabled" :attributes="new \Illuminate\View\ComponentAttributeBag($send)"><span aria-hidden="true">{{ $r['emoji'] }}</span><span class="pd-reaction-count" aria-hidden="true">{{ $r['count'] }}</span></x-pd.button>
    @endforeach
    <x-pd.icon-button label="Add reaction" icon="plus" size="icon-sm" class="pd-reaction-add" popovertarget="{{ $id }}" aria-haspopup="dialog" aria-expanded="false" :disabled="$disabled" :tip="false" />
    <div class="pd-popover pd-reaction-picker" id="{{ $id }}" popover role="dialog" tabindex="-1" data-align="start" wire:ignore.self>
        <div class="pd-reaction-grid" role="group" aria-label="Add reaction">
            @foreach ($choices as $emoji => $called)
                <x-pd.button variant="ghost" size="icon" class="pd-reaction-choice" :value="$emoji" aria-label="{{ $called }}" aria-pressed="{{ in_array($emoji, $mine, true) ? 'true' : 'false' }}" :attributes="new \Illuminate\View\ComponentAttributeBag($send)"><span aria-hidden="true">{{ $emoji }}</span></x-pd.button>
            @endforeach
        </div>
    </div>
</div>
