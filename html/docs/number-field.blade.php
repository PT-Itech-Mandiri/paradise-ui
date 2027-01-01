<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  <x-pd.number-field name="pieces" label="Pieces" :value="12" :min="1" :max="99" style="width: 10rem" />
  <x-pd.number-field name="length" label="Length" :value="6" :min="0" :step="0.5" unit="m" style="width: 11rem" />
</div>
