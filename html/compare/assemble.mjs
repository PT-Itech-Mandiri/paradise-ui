// assemble.mjs: the starters as a person gets them, in dist/html-try, and the Laravel one in the app on this machine
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { filesOf } from "../../cli/starter.ts";
import { SAMPLE } from "../pack.ts";
import { TOOLS, UI } from "./lib.mjs";

const fill = (id, to) => {
  for (const [f, text] of filesOf(`${id}/files`, SAMPLE)) {
    mkdirSync(dirname(join(to, f)), { recursive: true });
    writeFileSync(join(to, f), text);
  }
};
const TRY = `${UI}/dist/html-try`;
rmSync(TRY, { recursive: true, force: true });
for (const k of ["html", "php"]) {
  fill(k, `${TRY}/${k}`);
  cpSync(`${UI}/dist/html`, `${TRY}/${k}/paradise`, {
    recursive: true,
    filter: (f) => !f.endsWith(".zip"),
  });
}
cpSync(`${UI}/html/php/paradise.php`, `${TRY}/php/paradise.php`);
const app = `${TOOLS}/laravel`;
if (existsSync(app)) {
  fill("laravel-blade", app);
  rmSync(`${app}/resources/views/components/pd`, { recursive: true, force: true });
  mkdirSync(`${app}/resources/views/components`, { recursive: true });
  cpSync(`${UI}/html/blade/pd`, `${app}/resources/views/components/pd`, { recursive: true });
  cpSync(`${UI}/dist/html`, `${app}/public/paradise`, { recursive: true });
  writeFileSync(`${app}/routes/web.php`, readFileSync(`${app}/routes/orders.php`));
  const live = `${UI}/html/tests/laravel`;
  if (existsSync(live)) {
    cpSync(live, app, { recursive: true });
    writeFileSync(
      `${app}/routes/web.php`,
      `${readFileSync(`${app}/routes/orders.php`)}\nrequire __DIR__.'/live.php';\n`,
    );
  }
}
console.log("starters are together");
