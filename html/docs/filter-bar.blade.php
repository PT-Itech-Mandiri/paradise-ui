<x-pd.filter-bar name="filter[]">
  <x-slot:chips>
    <x-pd.filter-bar.chip name="Status" value="Open" field="filter[]" />
  </x-slot:chips>
  <x-pd.filter-bar.add id="filters">
    <x-pd.filter-bar.choice name="Status" value="Open" on />
    <x-pd.filter-bar.choice name="Status" value="Done" />
    <x-pd.filter-bar.choice name="Priority" value="High" />
    <x-pd.filter-bar.choice name="Owner" value="Me" />
  </x-pd.filter-bar.add>
  <x-pd.filter-bar.clear />
</x-pd.filter-bar>
