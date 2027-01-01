<script lang="ts">
  import NumberedPages from "./NumberedPages.svelte";
  import { day, type Order, STATE } from "./orders";

  const SIZE = 6;
  let { orders }: { orders: Order[] } = $props();
  let page = $state(1);
  // A list that got shorter has no such page any more.
  $effect(() => {
    page = Math.min(page, Math.max(1, Math.ceil(orders.length / SIZE)));
  });
  // A new one comes in at the top, so that is where to look.
  const newest = $derived(orders[0]?.id);
  $effect(() => {
    if (newest) page = 1;
  });
  const shown = $derived(orders.slice((page - 1) * SIZE, page * SIZE));
</script>

<div class="pd-table-frame">
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="pd-table-box" role="region" aria-label="Orders" tabindex="0">
    <table class="pd-table" aria-label="Orders">
      <thead>
        <tr>
          <th scope="col">Order</th>
          <th scope="col">Customer</th>
          <th scope="col" data-align="end">Tons</th>
          <th scope="col">Due</th>
          <th scope="col">State</th>
        </tr>
      </thead>
      <tbody>
        {#each shown as o (o.id)}
          <tr>
            <td><b>{o.id}</b></td>
            <td>{o.customer}</td>
            <td data-align="end">{o.tons.toFixed(1)}</td>
            <td>{day(o.due)}</td>
            <td><span class="pd-badge" data-dot data-variant={STATE[o.state][1]}>{STATE[o.state][0]}</span></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
{#if orders.length > SIZE}
  <NumberedPages bind:page class="pages" total={orders.length} size={SIZE} noun="orders" />
{/if}
