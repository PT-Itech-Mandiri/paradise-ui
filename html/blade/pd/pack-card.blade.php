{{-- One card of <x-pd.pack>. The slot is what one sees of it; name is read aloud. rarity: common, uncommon, rare, epic or legendary. --}}
@props(['id', 'name', 'rarity' => null, 'mark' => null])
<li {{ $attributes }} data-id="{{ $id }}" data-name="{{ $name }}" @if ($rarity !== null) data-rarity="{{ $rarity }}" @endif @if ($mark !== null) data-mark="{{ $mark }}" @endif>{{ $slot }}</li>
