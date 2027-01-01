<x-pd.guard-button>Cancel order SO-1042</x-pd.guard-button>
<script>
  document.addEventListener("pd:confirm", (event) => {
    if (event.target.matches(".pd-guard"))
      event.detail.wait(new Promise((done) => setTimeout(done, 900)));
  });
</script>
