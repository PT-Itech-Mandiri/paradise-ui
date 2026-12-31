# {{title}}

{{made}}, with TypeScript and Paradise UI.

```bash
{{install}}
{{start}}
```

{{open}}

| What                        | Where                                      |
| --------------------------- | ------------------------------------------ |
| The routes                  | {{routes}} |
| The screens, to be replaced | `src/screens/`, `src/data/orders.ts`       |
| The frame round the app     | `src/components/frame.tsx`                 |
| The first look              | `src/lib/look.ts`                          |
| Parts of Paradise UI        | `src/components/ui/`                       |

```bash
{{run}} list                 # all parts for React Native
{{run}} show drawer          # props and an example
{{run}} add stamp-pad        # put parts in
{{run}} init --style steel   # another first look
```

People can choose the look under Settings, and the phone keeps it. An app with one fixed look does not need that: take out `src/screens/settings.tsx` and give `LookProvider` in the frame `remember={null}`.

Paradise UI for React Native was checked by its types, its tests, the bundles for Android and iOS, and in a browser at the size of a phone. It was not tried on a real phone by its makers. Look at it on yours before you count on it.

More about {{framework}}: {{docs}}

## Licence

This project is yours. The parts of Paradise UI in it are free to use and change, also in a product you sell, but not to be sold as a UI kit: MIT with the Commons Clause, {{address}}/#/licence
