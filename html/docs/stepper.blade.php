<x-pd.stepper id="order-steps" :steps="['Goods', 'Delivery', 'Payment']" :current="1" back />
<div class="pd-actions" id="order-keys" style="justify-content: space-between; margin-top: 1.5rem">
  <x-pd.button variant="outline">Back</x-pd.button>
  <x-pd.button>Next</x-pd.button>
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
