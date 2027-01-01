<div class="pd-stack">
  <x-pd.alert title="The yard is closed on Friday" dismiss>Orders for that day go out on Monday.</x-pd.alert>
  <x-pd.alert title="Order saved" variant="success" />
  <x-pd.alert title="Two orders are late and wait for you" variant="warning">
    The customers have not been told.
    <x-slot:action><x-pd.button variant="outline" size="sm">Show them</x-pd.button></x-slot:action>
  </x-pd.alert>
  <x-pd.alert title="The price list could not be read" variant="destructive" />
</div>
