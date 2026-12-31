# The values of Paradise UI as data

`paradise.tokens.json` holds every colour, size, font and style, in the W3C design tokens format (2025.10). It is written from `themes/` by `node tools/tokens.ts`. Never change it by hand: `node tools/tokens.ts check` fails when it is old.

| Where                                   | What                                                                                   |
| --------------------------------------- | -------------------------------------------------------------------------------------- |
| `font.heading`, `sans`, `mono`, `serif` | Family names in the order to try, the npm package in the extension                     |
| `text.<step>.size`, `.line`             | The steps of text in pixels, `micro` to `6xl`                                          |
| `type.<role>.phone`, `.desktop`         | What a piece of text is: `title`, `body`, `label` and ten more. A phone is under 640 px |
| `space.<n>`                             | `4` is 16 px. A half is written `0_5`                                                  |
| `size.touch`, `breakpoint.<id>`         | The least a finger needs, and the widths                                               |
| `color.<row>.<step>`                    | Red, orange, yellow, teal and navy from 50 to 950                                      |
| `accent.<id>.<light or dark>`           | The lead colour: `primary`, `primary-hover`, `primary-foreground`, `link`, `ring`      |
| `density.<id>`                          | Heights and room: `compact`, `regular`, `roomy`                                        |
| `style.<id>.shape`                      | Corners, lines, weights and movement of a style                                        |
| `style.<id>.<light or dark>`            | Its `color`, `paint` and `shadow`                                                      |

A look is one style, one accent and one density. Read `style.<id>`, then lay `accent.<id>` and `density.<id>` over it. The density a style comes with is in its extension.

- Lengths, times and colours are worked out: no `calc()`, no `var()`, no `color-mix()`.
- A value with four sides is a group: `top`, `right`, `bottom`, `left`, or `top-left` and so on for corners.
- `{accent.red.light.primary}` points to another token. `paint` and `shadow` are written with red; `$extensions["com.paradiseperkasa.ui"].from` names the values they are made of, so another accent can take the place.
- Weight and letter spacing of titles belong to the style. In `type` stand those of the first one, and `from` says which value of `shape` to take instead.
- For CSS, take `$extensions["com.paradiseperkasa.ui"].css` of a style: `light` and `dark` are the custom properties as the web version has them. The one at the top of the file has the text steps and the colour rows.
- `leftOut` names values that the format has no type for. Their CSS is still in `css`.
