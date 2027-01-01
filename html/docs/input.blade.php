{{-- After a form that came back, the old value and the error of its name are there by themselves. --}}
<div class="pd-form">
  <x-pd.input name="company" label="Company" help="As it stands on the invoice" wrong="Write the name of the company" required placeholder="Acme Refinery" />
  <x-pd.input name="phone" type="tel" label="Phone" optional />
  <x-pd.input name="tons" type="number" label="Weight in tons" />
</div>
