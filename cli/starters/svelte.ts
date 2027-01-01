import { addHtml, isNew } from "../html.ts";
import type { Starter } from "../starter.ts";
import { exampleVite, setupVite } from "../vite-html.ts";

const svelte: Starter = {
  prepare: isNew,
  setup: setupVite,
  add: (c, names) => addHtml(c, names, setupVite),
  example(c) {
    exampleVite(
      c,
      "svelte/files",
      [
        "src/lib/Counter.svelte",
        "src/assets/hero.png",
        "src/assets/svelte.svg",
        "src/assets/vite.svg",
        "public/icons.svg",
      ],
      {
        pages:
          "`src/App.svelte`, with `src/lib/`, the data in `src/lib/orders.ts` and its own rules in `src/app.css`",
        code: '```svelte\n<button class="pd-button" data-variant="outline" type="button" onclick={() => print()}>Print</button>\n<select bind:value={terms} class="pd-select">...</select>\n```\n\n`Paradise.open("new-order")`, `Paradise.close("new-order")` and `Paradise.toast("Saved")` work in every component.',
      },
    );
  },
};
export default svelte;
