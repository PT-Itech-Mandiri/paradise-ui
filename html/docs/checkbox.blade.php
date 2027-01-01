<div class="pd-items">
  <x-pd.checkbox id="papers" label="All papers" all="papers[]" />
  <div class="pd-items" style="padding-left: 1.75rem">
    <x-pd.checkbox name="papers[]" value="mill" label="Mill certificate" checked />
    <x-pd.checkbox name="papers[]" value="list" label="Packing list" help="One for each truck" />
  </div>
  <x-pd.checkbox name="paint" label="Paint report, not for this steel" disabled />
</div>
