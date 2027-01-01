{{-- The lines of a tree. <x-pd.tree> writes it for every folder. --}}
@props(['nodes', 'selected' => null, 'open' => []])
@foreach ($nodes as $node)
    @php
        $folder = isset($node['children']);
        $icon = $node['icon'] ?? ($folder ? 'folder' : null);
    @endphp
    <li role="treeitem" data-value="{{ $node['id'] }}" aria-selected="{{ (string) $node['id'] === (string) $selected ? 'true' : 'false' }}" @if ($folder) aria-expanded="{{ in_array($node['id'], $open) ? 'true' : 'false' }}" @endif>
        <span class="pd-tree-row">
            @if ($folder)<x-pd.icon name="chevron-right" class="pd-tree-arrow" />@else<span class="pd-tree-space"></span>@endif
            @if ($icon)<x-pd.icon :name="$icon" class="pd-tree-folder" />@endif
            <span class="pd-tree-name">{{ $node['label'] }}</span>
            @isset($node['note'])<span class="pd-tree-note">{{ $node['note'] }}</span>@endisset
        </span>
        @if ($folder)
            <ul role="group"><x-pd.tree.nodes :nodes="$node['children']" :selected="$selected" :open="$open" /></ul>
        @endif
    </li>
@endforeach
