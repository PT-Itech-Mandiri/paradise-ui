<section class="pd-card" style="max-width: 28rem">
  <x-pd.list aria-label="Orders of today">
    <x-pd.list-row title="SO-1042" text="The north depot" icon="box" button>
      <x-slot:trailing><x-pd.badge variant="info" dot>On the road</x-pd.badge></x-slot:trailing>
    </x-pd.list-row>
    <x-pd.list-row title="SO-1043" text="Twelve valves and the bolts that go with them, for the pump house by the river" icon="alert-triangle" trailing="3 days" button />
    <x-pd.list-row title="Tell me when one is late" text="At eight in the morning" icon="circle-check" for="tell-late">
      <x-slot:control><input class="pd-switch" type="checkbox" role="switch" id="tell-late" name="tell-late" value="1" checked /></x-slot:control>
    </x-pd.list-row>
  </x-pd.list>
</section>
