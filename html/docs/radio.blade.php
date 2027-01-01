<x-pd.fieldset legend="How often" name="often" wrong="Choose one">
  <x-pd.radio name="often" value="day" label="Every day" required />
  <x-pd.radio name="often" value="week" label="Every week" checked required />
</x-pd.fieldset>
<x-pd.fieldset legend="Transport" name="transport" cards>
  <x-pd.choice name="transport" value="truck" title="By truck" icon="truck" checked>Two days, to your gate</x-pd.choice>
  <x-pd.choice name="transport" value="fetch" title="You fetch it" icon="package">From tomorrow, at gate 2</x-pd.choice>
</x-pd.fieldset>
