<script lang="ts">
  // Numbered pages, drawn by Paradise UI: <NumberedPages bind:page total={120} size={25} noun="orders" />
  type Props = { page: number; total: number; size?: number; noun?: string; class?: string };
  let { page = $bindable(), total, size = 25, noun = "rows", class: name }: Props = $props();
  let box: HTMLElement;
  $effect(() => Paradise.pages(box, { page, total, size, noun, go: (to) => (page = to) }));
</script>

<div bind:this={box} class={name}></div>
