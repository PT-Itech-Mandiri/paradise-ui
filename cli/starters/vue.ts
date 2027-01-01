import { addHtml, isNew } from "../html.ts";
import type { Starter } from "../starter.ts";
import { exampleVite, setupVite } from "../vite-html.ts";

const vue: Starter = {
  prepare: isNew,
  setup: setupVite,
  add: (c, names) => addHtml(c, names, setupVite),
  example(c) {
    exampleVite(
      c,
      "vue/files",
      [
        "src/components/HelloWorld.vue",
        "src/assets/hero.png",
        "src/assets/vue.svg",
        "src/assets/vite.svg",
        "public/icons.svg",
      ],
      {
        pages:
          "`src/App.vue`, with `src/components/`, the data in `src/orders.ts` and its own rules in `src/style.css`",
        code: '```vue\n<button class="pd-button" data-variant="outline" type="button" @click="print()">Print</button>\n<select v-model="terms" class="pd-select">...</select>\n```\n\n`Paradise.open("new-order")`, `Paradise.close("new-order")` and `Paradise.toast("Saved")` work in every component.',
      },
    );
  },
};
export default vue;
