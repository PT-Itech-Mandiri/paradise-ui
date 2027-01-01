@php($board = [
  ['new', 'To pick', null, [['SO-1051', 'Seamless pipe 6 in', 'Acme Refinery'], ['SO-1052', 'Weld neck flanges 4 in', 'Contoso Water'], ['SO-1053', 'Spiral gaskets 6 in', 'Fabrikam Power']]],
  ['doing', 'Packing', 2, [['SO-1048', 'Butterfly valves 8 in', 'Litware Chemical']]],
  ['done', 'On the road', null, []],
])
<x-pd.kanban label="Orders of this week" name="board">
  @foreach ($board as [$column, $title, $limit, $cards])
    <x-pd.kanban.column :key="$column" :$title :$limit>
      @foreach ($cards as [$id, $goods, $customer])
        <x-pd.kanban.card :$id :label="$id">
          <p style="font-weight:600">{{ $goods }}</p>
          <p style="color:var(--muted-foreground);font-size:var(--fs-small)">{{ $customer }}</p>
          <x-pd.badge style="margin-top:0.375rem">{{ $id }}</x-pd.badge>
        </x-pd.kanban.card>
      @endforeach
    </x-pd.kanban.column>
  @endforeach
</x-pd.kanban>
