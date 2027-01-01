import {
  addHtml,
  dressPages,
  isNew,
  LINES,
  pagesIn,
  putParadise,
  putPhp,
  wordsHtml,
} from "../html.ts";
import type { Context, Starter } from "../starter.ts";

/** What a visitor gets lies in public/ or beside the pages, and paradise.php wants its pictures next to it. */
const setup = (c: Context) => {
  const web = !c.has("index.php") && c.has("public/index.php") ? "public/" : "";
  putParadise(c, `${web}paradise/`);
  putPhp(c, `${web}paradise.php`);
  dressPages(
    c,
    pagesIn(
      c,
      web.replace("/", ""),
      /^(?!.*(?:^|\/)(?:vendor|paradise)\/).*\.(?:php|html?)$/,
    ).filter((f) => !f.endsWith("paradise.php") && c.read(f).includes("</head>")),
    LINES("paradise/"),
  );
};
const php: Starter = {
  prepare: isNew,
  setup,
  add: (c, names) => addHtml(c, names, setup, "php"),
  example(c) {
    c.copy("php/files");
    wordsHtml(c, {
      needs: "PHP 8.2 or newer. `php -v` says which one is there.",
      start: "```bash\nphp -S localhost:8000\n```\n\nThen open http://localhost:8000.",
      pages: "`index.php`, with its data in `orders.php` and its own rules in `style.css`",
      parts:
        "`paradise.php` and `paradise/`. They are ours and a newer copy takes their place, so write your functions and rules elsewhere.",
      code: "```php\n<?php require __DIR__ . '/paradise.php'; ?>\n<?= pd\\button('Print', 'outline', icon: 'printer') ?>\n```\n\nText you give to a part is shown as text. HTML of your own goes through `pd\\html()`, and never put words of a person in there.",
    });
  },
};
export default php;
