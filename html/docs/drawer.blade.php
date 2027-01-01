<x-pd.button variant="outline" commandfor="order" command="show-modal">Show the order</x-pd.button>
<x-pd.drawer id="order" title="SO-1042" text="Acme Refinery">
  Twelve tons of pipe, due on 22 January 2027.
  <x-slot:footer>
    <x-pd.button variant="outline" commandfor="order" command="close">Close</x-pd.button>
    <x-pd.button>Approve</x-pd.button>
  </x-slot:footer>
</x-pd.drawer>
