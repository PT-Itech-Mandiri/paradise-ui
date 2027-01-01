import { addHtml, dressPages, isNew, LINES, pagesIn, putParadise, wordsHtml } from "../html.ts";
import type { Context, Starter } from "../starter.ts";

const setup = (c: Context) => {
  putParadise(c, "paradise/");
  dressPages(c, pagesIn(c, "", /\.html?$/), LINES("paradise/"));
};
const html: Starter = {
  prepare: isNew,
  setup,
  add: (c, names) => addHtml(c, names, setup),
  example(c) {
    c.copy("html/files");
    wordsHtml(c, {
      needs: "Only a browser.",
      start: "Open index.html with a double click.",
      pages: "`index.html`, with its own rules in `style.css` and its script in `app.js`",
      parts:
        "`paradise/`. It is ours and a newer copy takes its place, so write your rules elsewhere.",
      code: '```html\n<button class="pd-button" data-variant="outline" type="button">Print</button>\n```',
      more: "\nTo take the style from the web instead, write https://ui.paradiseperkasa.com/html in place of `paradise` in the two lines of the head, and delete the folder.\n",
    });
  },
};
export default html;
