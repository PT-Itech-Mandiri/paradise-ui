<div style="display: grid; gap: 1.5rem; max-width: 24rem">
  <x-pd.slider label="Discount" name="discount" :value="5" :max="15" />
  <x-pd.slider label="Weight in tons" name="weight" :value="[4, 18]" :max="30" />
</div>
