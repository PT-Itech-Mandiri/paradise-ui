<x-pd.button commandfor="bay" command="show-modal">Open bay shutter</x-pd.button>
<x-pd.shutter-dialog id="bay" title="Dispatch gate clearance" text="Confirm that the mill certificate and packing list are strapped to bundle 14 before lifting the shutter.">
  <p>The truck is parked at the west bay with 18 seamless joints loaded.</p>
  <x-slot:footer>
    <x-pd.button variant="outline" size="sm" commandfor="bay" command="close">Hold</x-pd.button>
    <x-pd.button size="sm" commandfor="bay" command="close">Clear bay</x-pd.button>
  </x-slot:footer>
</x-pd.shutter-dialog>
