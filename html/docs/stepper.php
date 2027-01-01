<?= pd\stepper(['Goods', 'Delivery', 'Payment'], 1, back: true, id: 'order-steps') ?>
<div class="pd-actions" id="order-keys" style="justify-content: space-between; margin-top: 1.5rem">
  <?= pd\button('Back', variant: 'outline') ?>
  <?= pd\button('Next') ?>
</div>
<script>
  {
    const steps = document.getElementById("order-steps");
    const [back, next] = document.getElementById("order-keys").children;
    const draw = () => {
      const at = Number(steps.dataset.current);
      back.disabled = at === 0;
      next.disabled = at === steps.children.length;
      next.textContent = at >= steps.children.length - 1 ? "Order" : "Next";
    };
    back.addEventListener("click", () => steps.dataset.current--);
    next.addEventListener("click", () => steps.dataset.current++);
    new MutationObserver(draw).observe(steps, { attributes: true });
    draw();
  }
</script>
