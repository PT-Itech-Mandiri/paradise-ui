# {{title}}

{{framework}} with React, TypeScript, Tailwind 4 and Paradise UI.

```bash
{{install}}
{{dev}}
{{build}}
```

| What                       | Where                       |
| -------------------------- | --------------------------- |
| The pages                  | {{pages}} |
| The menu and the frame     | `{{components}}/frame.tsx`  |
| The example, to be replaced | `{{components}}/orders-page.tsx`, `{{lib}}/orders.ts` |
| The look                   | `{{css}}`, and first in `{{lib}}/first-look.ts` |
| Parts of Paradise UI       | `{{components}}/ui/`        |

```bash
{{run}} list                 # all parts
{{run}} add tabs drawer      # put parts in
{{run}} init --style steel   # another style
{{run}} audit                # what is not from the library
```

People can choose the look on the page Look. An app with one fixed look does not need that: take out `LookProvider` in `{{components}}/frame.tsx`, `{{components}}/look-page.tsx`, `{{components}}/theme-switch.tsx` and the script of the look in the head. The style in `{{css}}` stays.

More about {{framework}}: {{docs}}

## Licence

This project is yours. The parts of Paradise UI in it are free to use and change, also in a product you sell, but not to be sold as a UI kit: MIT with the Commons Clause, {{address}}/#/licence
