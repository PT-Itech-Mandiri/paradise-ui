<x-pd.button commandfor="ask" command="show-modal">Ask for a price</x-pd.button>
{{-- method="post" adds @csrf by itself. --}}
<x-pd.dialog id="ask" title="Ask for a price" text="We answer within one working day." form method="dialog">
  <x-pd.input name="goods" id="ask-goods" label="What do you need?" placeholder="240 m of 6 in pipe" />
  <x-slot:footer>
    <x-pd.button variant="outline" commandfor="ask" command="close">Cancel</x-pd.button>
    <x-pd.button type="submit">Send</x-pd.button>
  </x-slot:footer>
</x-pd.dialog>
