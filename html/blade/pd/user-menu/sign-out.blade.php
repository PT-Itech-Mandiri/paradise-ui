{{-- The last line of a user menu. type="submit" form="logout" posts your sign-out form. --}}
<x-pd.menu.line />
<x-pd.menu.item icon="logout" {{ $attributes }}>{{ $slot->isEmpty() ? 'Sign out' : $slot }}</x-pd.menu.item>
