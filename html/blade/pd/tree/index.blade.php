{{--
  Folders in folders: <x-pd.tree label="Places" :nodes="$nodes" selected="rack-b" :open="['one']" />.
  A node is ['id' => .., 'label' => .., 'note' => .., 'icon' => .., 'children' => [..]].
--}}
@props(['label', 'nodes', 'selected' => null, 'open' => []])
<ul {{ $attributes->class('pd-tree')->merge(['role' => 'tree', 'aria-label' => $label]) }}>
    <x-pd.tree.nodes :nodes="$nodes" :selected="$selected" :open="$open" />
</ul>
