<div style="width: 100%; max-width: 24rem">
  <x-pd.form id="new-order">
    <x-pd.input name="number" label="Order number" value="SO-1042" reserve required pattern="SO-\d{4}" />
    <x-pd.button type="submit">Make order</x-pd.button>
  </x-pd.form>
</div>
<script>
  // Your server answers here. Its errors go to the field with that name: Paradise.errors(form, { number: "..." }).
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "new-order") return;
    e.preventDefault();
    const number = e.target.elements.number.value;
    const taken = ["SO-1042"].includes(number);
    Paradise.errors(e.target, taken ? { number: `${number} is already an order` } : {});
    if (!taken) Paradise.toast({ title: `${number} is made`, variant: "success" });
  });
</script>
