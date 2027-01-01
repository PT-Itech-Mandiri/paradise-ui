{{--
  A face that opens a menu: <x-pd.user-menu id="account" name="Sample User" email="user@example.com">
  <x-pd.menu.item icon="settings">Settings</x-pd.menu.item><x-pd.user-menu.sign-out form="logout" type="submit" /></x-pd.user-menu>
--}}
@props(['id', 'name', 'email' => null, 'src' => null, 'status' => null, 'label' => null, 'align' => 'end'])
<x-pd.button variant="ghost" size="icon" id="{{ $id }}-button" popovertarget="{{ $id }}" aria-haspopup="menu" aria-expanded="false" aria-label="{{ $label ?? 'Account of '.$name }}" {{ $attributes->class('pd-user-menu') }}><x-pd.avatar :$name :$src :$status size="sm" /></x-pd.button>
<div class="pd-menu pd-user-popup" id="{{ $id }}" popover role="menu" tabindex="-1" aria-labelledby="{{ $id }}-button" @if ($align !== 'end') data-align="{{ $align }}" @endif>
    <div role="group" aria-labelledby="{{ $id }}-who">
        <div class="pd-menu-label pd-user" id="{{ $id }}-who">
            <span class="pd-user-name">{{ $name }}</span>
            @if ($email)<span class="pd-user-email">{{ $email }}</span>@endif
        </div>
    </div>
    <hr class="pd-menu-line" role="separator">
    {{ $slot }}
</div>
