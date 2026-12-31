# {{title}}

A web app on Vite, React, TypeScript, Tailwind 4 and Paradise UI.

```bash
pnpm install
pnpm dev      # http://localhost:5173
pnpm build    # checks the types, then writes dist/
```

| What                        | Where                                      |
| --------------------------- | ------------------------------------------ |
| Pages and the menu          | `src/shell.tsx`                            |
| The example, to be replaced | `src/pages/orders.tsx`, `src/data/`        |
| The look                    | `src/paradise.css`, and first in `src/app.tsx` |
| Parts of Paradise UI        | `src/components/ui/`                       |

```bash
{{run}} list                 # all parts
{{run}} add tabs drawer      # put parts in
{{run}} init --style steel   # another style
{{run}} audit                # what is not from the library
```

The library answers only inside the company's tailnet.

People can choose the look on the page Look. An app with one fixed look does not need that: take out `LookProvider` in `src/app.tsx`, `src/pages/look.tsx`, `src/components/theme-switch.tsx` and the script in `index.html`. The style in `src/paradise.css` stays.
