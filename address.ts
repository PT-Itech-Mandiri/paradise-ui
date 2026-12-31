/**
 * Where the registry is served, once. The commands in the docs and the `@paradise` address that `start-*` writes into a
 * project's components.json come from here. Another address: `PARADISE_UI=https://ui.example.com pnpm build`.
 */
export const ADDRESS =
  (typeof process === "undefined" ? undefined : process.env.PARADISE_UI) ??
  "https://cmmhero-dev.tail4d586b.ts.net:8456";
export const NAMESPACE = "@paradise";
export const ITEM_URL = `${ADDRESS}/r/{name}.json`;
