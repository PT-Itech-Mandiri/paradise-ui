<?= pd\guard_button('Cancel order SO-1042') ?>
<script>
  document.addEventListener("pd:confirm", (event) => {
    if (event.target.matches(".pd-guard"))
      event.detail.wait(new Promise((done) => setTimeout(done, 900)));
  });
</script>
