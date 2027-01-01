<div style="max-width: 24rem; text-align: center">
  <x-pd.slide-unlock name="release" label="Slide to release order" done="Released" />
  <small data-released>0 released</small>
</div>
<script>
  let released = 0;
  document.addEventListener("pd:unlock", () => {
    document.querySelector("[data-released]").textContent = `${++released} released`;
  });
</script>
