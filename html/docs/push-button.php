<div class="pd-actions">
  <?= pd\push_button('Send the quotation', size: 'lg', icon: 'send', id: 'send-quotation') ?>
  <?= pd\push_button('Keep it', tone: 'navy') ?>
  <?= pd\push_button('Cancel', tone: 'cream', size: 'sm') ?>
</div>
<script>
  document.addEventListener("pd:press", (event) => {
    if (event.target.id === "send-quotation")
      event.detail.wait(new Promise((done) => setTimeout(done, 1600)));
  });
</script>
