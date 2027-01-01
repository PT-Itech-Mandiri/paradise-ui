<div class="pd-actions">
  <x-pd.push-button size="lg" icon="send" id="send-quotation">Send the quotation</x-pd.push-button>
  <x-pd.push-button tone="navy">Keep it</x-pd.push-button>
  <x-pd.push-button tone="cream" size="sm">Cancel</x-pd.push-button>
</div>
<script>
  document.addEventListener("pd:press", (event) => {
    if (event.target.id === "send-quotation")
      event.detail.wait(new Promise((done) => setTimeout(done, 1600)));
  });
</script>
