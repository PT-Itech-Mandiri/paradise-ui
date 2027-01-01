<?= pd\hold_button('Hold to delete', done: 'Deleted') ?>
<script>
  document.addEventListener("pd:confirm", (event) => {
    if (event.target.matches(".pd-hold")) Paradise.toast({ title: "SO-1042 is deleted" });
  });
</script>
