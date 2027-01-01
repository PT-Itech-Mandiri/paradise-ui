<div style="max-width: 24rem; text-align: center">
  <?= pd\slide_unlock('release', 'Slide to release order', 'Released') ?>
  <small data-released>0 released</small>
</div>
<script>
  let released = 0;
  document.addEventListener("pd:unlock", () => {
    document.querySelector("[data-released]").textContent = `${++released} released`;
  });
</script>
