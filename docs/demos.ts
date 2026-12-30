import { type ComponentType, lazy, type LazyExoticComponent } from "react";

const code = import.meta.glob<string>("./demos/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});
const parts = import.meta.glob<{ default: ComponentType }>("./demos/*.tsx");
/** The example of each component: the part itself, and its text. They are one file, so the code shown is the code that runs. */
export const DEMOS: Record<string, { Demo: LazyExoticComponent<ComponentType>; code: string }> =
  Object.fromEntries(
    Object.entries(parts).map(([path, load]) => [
      path.slice(8, -4),
      { Demo: lazy(load), code: code[path] ?? "" },
    ]),
  );
