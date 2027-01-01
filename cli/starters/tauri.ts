import { json } from "../project.ts";
import { copyReact, exampleReact, paths, tailwindVite, words } from "../react.ts";
import type { Context, Starter } from "../starter.ts";
import { RUNS } from "../tools.ts";

type Conf = {
  identifier: string;
  app: { windows: object[]; security: object; [key: string]: unknown };
  [key: string]: unknown;
};
/** The page may load its own files and talk to its own Rust, and nothing else. */
const CSP = {
  "default-src": "'self'",
  "img-src": "'self' data: blob:",
  // Vite writes the smallest font files into the CSS.
  "font-src": "'self' data:",
  "connect-src": "ipc: http://ipc.localhost",
  "object-src": "'none'",
  "base-uri": "'none'",
  "form-action": "'none'",
  "frame-ancestors": "'none'",
};
/** While you work, Vite puts styles and its own script into the page and talks to it. */
const DEV_CSP = {
  ...CSP,
  "script-src": "'self' 'unsafe-inline'",
  "style-src": "'self' 'unsafe-inline'",
  "connect-src": "'self' ws: ipc: http://ipc.localhost",
};
/** What Tauri needs on top of what its own command makes, for a page of React or of plain HTML. */
export function shell(c: Context) {
  const window = {
    label: "main",
    title: c.title,
    width: 1080,
    height: 720,
    minWidth: 360,
    minHeight: 480,
    center: true,
    visible: false,
  };
  const mac = { titleBarStyle: "Overlay", hiddenTitle: true };
  c.edit("src-tauri/tauri.conf.json", (t) => {
    const conf = json(t) as Conf;
    // The rules for an identifier are tighter than those for the name of a folder.
    conf.identifier = `com.example.${c.name.replaceAll(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`;
    conf.productName = c.title;
    conf.app = {
      ...conf.app,
      windows: [{ ...window, decorations: false }],
      security: { csp: CSP, devCsp: DEV_CSP, freezePrototype: true },
    };
    return `${JSON.stringify(conf, null, 2)}\n`;
  });
  // Tauri lays this over the file above on a Mac. A list is replaced as a whole there, so the window stands in both.
  c.put(
    "src-tauri/tauri.macos.conf.json",
    `${JSON.stringify({ $schema: "https://schema.tauri.app/config/2", app: { windows: [{ ...window, ...mac }] } }, null, 2)}\n`,
  );
  c.edit("src-tauri/Cargo.toml", (t) =>
    t
      .replace(/^tauri-plugin-opener.*\n/m, "")
      .replace(
        /^\[dependencies\]\n/m,
        `[features]\n# "tray" puts the app in the tray, "window-state" opens the window where it was closed.\ndefault = ["window-state"]\ntray = ["tauri/tray-icon"]\nwindow-state = ["dep:tauri-plugin-window-state"]\n\n$&tauri-plugin-window-state = { version = "2", optional = true }\n`,
      ),
  );
  if (/plugin-opener/.test(c.read("package.json")))
    c.edit("package.json", (t) => t.replace(/,\s*"@tauri-apps\/plugin-opener": "[^"]*"/, ""));
  c.copy("tauri/files/src-tauri", "src-tauri/");
  c.say(
    "Give the app its own address: `identifier` in src-tauri/tauri.conf.json says com.example now.",
  );
  c.say(
    `Its icon: \`${RUNS[c.pm]} tauri${c.pm === "npm" ? " --" : ""} icon my-icon.png\` makes every size of it.`,
  );
}
const tauri: Starter = {
  prepare(c) {
    tailwindVite(c);
    paths(c, "tsconfig.json", "./src");
    // Its template stops at ES2020. Our parts use a little of ES2022, which every webview of Tauri 2 knows.
    c.edit("tsconfig.json", (t) => t.replaceAll('"ES2020"', '"ES2022"'));
    c.put("src/index.css", '@import "tailwindcss";\n');
    c.edit("src/main.tsx", (t) => t.replace(/import App from .*\n/, '$&import "./index.css";\n'));
  },
  example(c) {
    for (const f of ["src/App.css", "src/assets/react.svg", "public/vite.svg", "public/tauri.svg"])
      if (c.has(f)) c.remove(f);
    exampleReact(c);
    shell(c);
    copyReact(c, "tauri/files", "");
    c.copy("react/brand", "public/");
    words(c, {
      pages: "`src/App.tsx`",
      components: "src/components",
      lib: "src/lib",
      css: "src/paradise.css",
    });
    const run = `${RUNS[c.pm]} tauri${c.pm === "npm" ? " --" : ""}`;
    c.edit("README.md", (t) =>
      t.replace(
        /\n## Licence\n/,
        `
## The window

\`${run} dev\` opens the app, \`${run} build\` makes the installer for the system you are on.

| What                             | Where                                                   |
| -------------------------------- | ------------------------------------------------------- |
| The title bar                    | \`src/components/title-bar.tsx\`                          |
| Light and dark as the system has it | \`src/lib/system-mode.ts\`                             |
| The tray, and the window where it was closed | \`[features]\` in \`src-tauri/Cargo.toml\`   |
| What the page may ask of the system | \`src-tauri/capabilities/default.json\`               |
| What the page may load           | \`csp\` in \`src-tauri/tauri.conf.json\`                    |

The title bar is ours on Windows and Linux. On a Mac the system keeps its three buttons and draws them over our bar.

The built program was tried in a window on Linux. Not tried yet: Windows, a Mac, \`${run} dev\`, the tray, and the window that opens where it was closed.
$&`,
      ),
    );
  },
};
export default tauri;
