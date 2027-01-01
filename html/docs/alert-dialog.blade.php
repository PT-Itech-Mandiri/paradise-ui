<x-pd.button variant="destructive" commandfor="delete-order" command="show-modal">Delete order</x-pd.button>
{{-- method="dialog" only closes it. For a form of yours: method="post" action="..." and @csrf comes by itself. --}}
<x-pd.alert-dialog id="delete-order" title="Delete SO-1042?" action="Delete order" danger icon="trash">
  Its papers and remarks go with it. This cannot be undone.
</x-pd.alert-dialog>
