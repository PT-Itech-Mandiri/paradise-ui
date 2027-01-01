# How Paradise UI moves

This is a tool people use all day, so movement is short and quiet. It answers a press, shows where something came from, and closes a gap that would otherwise jump. If it does none of those, it stays still.

## The values

Each style has its own times, distances and curves at the end of its block in [`themes/shape.ts`](../themes/shape.ts). A style that names none gets the standard ones. Parts never read those directly. They read the `--m-*` values, which already include what the app and the reader want.

| The style says          | Parts read                      | For                                                     |
| ----------------------- | ------------------------------- | ------------------------------------------------------- |
| `t-press`               | `--m-press`                     | going down under a finger                               |
| `t-fast`                | `--m-fast`                      | hover, colours, coming back up                          |
| `t-pop`, `pop-*`        | `--m-pop`, `--m-pop-scale`, ... | what opens beside something: menus, lists, tips         |
| `t-out`                 | `--m-out`                       | everything that closes. Always shorter than the opening |
| `t-box`, `box-*`        | `--m-box`, `--m-box-scale`, ... | what opens over the page: dialogs, drawers, toasts      |
| `t-glide`, `ease-glide` | `--m-glide`                     | what moves or grows on the page                         |
| `ease-mark`             | `--ease-mark`                   | the mark behind a tab. It stops where it is going       |
| `beat`                  | `--m-beat`                      | how long the inside of a box waits for the box          |
| `slide`, `shake`        | `--m-slide`, `--m-shake`        | steps and tabs from the side, "no"                      |
| `press-tone`            | `--press-tone`                  | how much darker a press is                              |

|                       | lobby | steel | outline | pop | linen | foundry | brand | console |
| --------------------- | ----- | ----- | ------- | --- | ----- | ------- | ----- | ------- |
| menu opens, ms        | 180   | 90    | 180     | 190 | 170   | 150     | 180   | 190     |
| anything closes, ms   | 120   | 60    | 130     | 100 | 100   | 80      | 120   | 90      |
| dialog opens, ms      | 260   | 130   | 260     | 280 | 200   | 190     | 240   | 210     |
| mark or row moves, ms | 240   | 110   | 240     | 260 | 180   | 170     | 220   | 190     |

Pop is the loudest and Steel hardly moves. No curve and no spring goes visibly past its goal: overshoot grows with the way, so a mark that crossed a long sidebar or a cap in a short tray left its box. The springs of the controls keep their damping at three quarters of critical or more, and a test looks. In Console a key goes down at once and stops hard at the end of its way.

### Turning it down

```css
:root {
  --motion: 0.5; /* 1 as drawn, 0.5 twice as quick, 0 none */
}
```

That is all an app has to write. Set it on an element and it holds for what is inside, except popups, which hang on the body. Loops that say "still busy" (spinner, skeleton, a bar without an end) go on at 0, because a stopped spinner looks like a crash.

A reader who asked their computer for less movement gets `--travel: 0`. Nothing changes place or size, short fades remain. This comes with the theme, nobody has to write it.

## The helpers

`lib/motion.tsx` has what CSS cannot do alone. All of them start from where a thing is seen now, so a change half way turns round instead of starting over.

| Helper           | Does                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------ |
| `Glide`          | one mark that goes to whichever element is chosen or under the mouse                       |
| `Room`           | a box that grows and shrinks with what is in it                                            |
| `Turn`           | a number, icon or step that changes in its place                                           |
| `Presence`       | keeps what was removed until it has gone, closes the gap, hands the focus to the neighbour |
| `useOrder`       | rows keep their identity and glide to their new place                                      |
| `Neighbour`      | a popup that opens right after its neighbour comes from there                              |
| `shake`, `nudge` | "no", and "heard you, but I stay"                                                          |

`hooks/use-work.ts` runs the work behind a button and says how it ended.

```tsx
const save = useWork(() => api.save(order));
<Button state={save.state} onClick={save.run}>
  Save
</Button>;
```

## What is open can be seen

Base UI opens a popup in two steps. It mounts it with `data-starting-style` and takes that away in the next frame. Parts used to be transparent for as long as it was there. When the browser gives the page no frame, because the computer is busy or the tab is behind another one, the second step does not come, and an open menu stays invisible until it does.

So nothing that must be seen waits for a script:

- It enters with `@starting-style` (`starting:` in Tailwind). That belongs to the browser. Without it, or in a browser that does not know it, the popup is simply there.
- It leaves with `data-closed:`. Open again half way, and the attribute is gone, so the popup goes back to full from where it is.
- Base UI writes `transition: none` on the element for the first step. That is why the transition in `popup` has its `!`, and why its time is a value of its own, `--pop-time`.
- What stands in the middle of the window does so with `inset-0 m-auto`. Moved by half of itself it lands between two pixels at some window heights, and a line meant for "there is more" shows where nothing scrolls.
- In `lib/motion.tsx` everything a run holds is let go when the run ends and also when it is cancelled.

The tick in a list and what folds (accordion, collapsible) still use `data-starting-style`. With `@starting-style` they would move when the page loads. A tick that comes late is no harm: the line is marked as chosen all the same.

## The first picture

What a press costs before anything is seen counts more than the frames after it. Three rules keep it low:

- Nothing is measured right after React has written to the page. `Room` and `Glide` let a `ResizeObserver` tell them, `useOrder` reads the old places before the change.
- No class that ends in "any child": `*:`, `space-*`, `divide-*`. The browser tries such a rule on every element of the page whenever a style changes. Put the class on the elements themselves, or name them: `[&>a]:`. A test looks for them.
- A list too long to glide is not measured at all.

## Every part

"Before" is what it did at the start of this work. "Nothing" means that it changed from one frame to the next.

### Pressing

| Part                                  | Before                            | Now                                                                                  |
| ------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------ |
| button, icon-button, toggle, toolbar  | same time down and up             | down at once, up slower; darker, smaller or lower as the style has it                |
| button while it works                 | text jumped aside for the spinner | same width; spinner, then a tick or a cross in the same place; a failed one shakes   |
| toggle-group, segmented-control, tabs | the mark moved, not its width     | mark goes and grows to the chosen one, turns round half way                          |
| tabs, a list that is too long         | cut at the edge                   | fades on the side where it goes on; the chosen tab never stands in the fade          |
| pagination                            | nothing                           | the mark goes to the new page; the arrows keep the focus at the ends                 |
| checkbox, radio-group, switch         | tick grew                         | tick grows, goes quicker than it comes; the knob gets a little smaller while pressed |
| slider                                | knob grew                         | knob grows under the finger, value follows without delay                             |
| link                                  | nothing                           | colour and line fade                                                                 |

### Opening beside something

| Part                                                                                   | Before                                                     | Now                                                                                  |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| popover, menu, context-menu, select, combobox, autocomplete, date-picker, preview-card | grew, closed in a fixed 100 ms, not from the left or right | grow out of what opened them, go back the same way, quicker                          |
| combobox, chips                                                                        | faded in, gone at once                                     | the ones behind a removed chip close up, unless a key took it                        |
| menubar                                                                                | each menu blinked in                                       | the next menu slides over from the last one                                          |
| submenu                                                                                | nothing from the side                                      | comes out of its line                                                                |
| lines in them                                                                          | nothing                                                    | one ground glides after the mouse; with the keys it is there at once; the tick grows |
| tooltip                                                                                | grew                                                       | first one waits and grows, the next one beside it slides over                        |
| navigation-menu                                                                        | content slid, the box jumped                               | the box grows to the new content as well                                             |

### Opening over the page

| Part           | Before                      | Now                                                                                                                                                                       |
| -------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| dialog         | faded and grew as one       | backdrop and box, then what is in it a beat later; steps slide while the box glides to their height; a dialog under another steps back; an invalid form shakes its fields |
| alert-dialog   | as dialog                   | the same, and a press beside it gives a nudge, because it needs an answer                                                                                                 |
| shutter-dialog | a stretched picture         | the shutter really rolls up                                                                                                                                               |
| drawer         | slid, 300 ms in every style | slides, its content a beat later; follows the finger and leaves at the speed of the flick                                                                                 |
| toast          | 400 ms                      | comes in, the others make room; the text turns when work is done; goes the way it is swiped                                                                               |
| command        | faded                       | nothing, see below                                                                                                                                                        |

### Folding, growing, changing

| Part                             | Before                                | Now                                                                                                                                                                                                    |
| -------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| accordion, collapsible           | text slid, everything under it jumped | the height glides both ways                                                                                                                                                                            |
| tree                             | arrow turned, branches jumped         | branches fold and unfold                                                                                                                                                                               |
| sidebar                          | jumped                                | the width glides, the words fade and are cut by the edge, the icons stay put, the mark goes to the current page                                                                                        |
| data-table                       | nothing                               | up to 12 rows glide to their place after sorting; a longer table, or a page of other rows, fades in as one, and so does a table that gets other columns; the arrow turns; `detail` unfolds under a row |
| tag, file lists, quotation lines | nothing                               | a new one makes room, a removed one closes its gap                                                                                                                                                     |
| tabs, content                    | nothing                               | comes from the side of its tab, the box glides to its height                                                                                                                                           |
| stepper                          | nothing                               | the line fills, the tick pops                                                                                                                                                                          |
| calendar                         | nothing                               | the month comes from its side                                                                                                                                                                          |
| field, form                      | errors pushed the form down           | the error makes room and fades in; wrong fields shake once on submit                                                                                                                                   |
| file-upload, file-item           | colour                                | colour and arrow while something hangs over it, without flicker; the end of a file turns in                                                                                                            |
| stat, badge                      | nothing                               | the figure turns up when it grew, down when it shrank                                                                                                                                                  |
| progress, meter, pipe-progress   | 300 ms in every style                 | in the time of the style; an unknown length is an even block that goes along                                                                                                                           |
| skeleton                         | pulse                                 | quiet pulse of tone, no light passing through                                                                                                                                                          |

### The controls you feel

Their springs, drags and mechanisms were there already. What came with the merge:

| Part                                                     | Before                                      | Now                                                                                     |
| -------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------- |
| all of them                                              | times of their own, deaf to `--motion`      | fades use the times of the style; `--motion` makes the springs quicker or stops them    |
| paper-tray                                               | a sheet taken out was gone, the rest jumped | it is lifted out, the others settle, the names close up, the focus goes to the next one |
| code-lock, pull-cord, ball-valve, breaker-panel          | words blinked                               | words fade over in their place                                                          |
| bolt-ring, sound-key                                     | number and icon blinked                     | the number turns up with each bolt, the loudspeaker pops                                |
| key-bank, stamp-pad, throttle-lever, breaker-panel lamps | changed at once                             | fade                                                                                    |

What the finger holds stays without delay, and so do the figures beside it (rotary-knob, range-faders, throttle-lever).

### Screens

| Screen       | Now                                                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| dashboard    | a dismissed notice closes its gap; months and days come from their side; counting stock fades over to the figures                                |
| orders       | sorting and filtering glide, the panel comes in from the right and the table fades over to its new width, approving shows its work in the button |
| inbox        | a sent message fades in, the mark goes to the open conversation, loading fades over to the list                                                  |
| product      | tabs from their side; from the front view to the side view as well                                                                               |
| library      | slides snap, filters and uploads make room and close up                                                                                          |
| workspace    | the mark goes to the section, bars settle, the save bar comes and goes                                                                           |
| quotation    | lines and files make room and close up, totals turn                                                                                              |
| settings     | tabs from their side, saving tells you in a toast                                                                                                |
| sign-in      | from step to step, the focus goes along                                                                                                          |
| the showcase | pages fade; another style, accent or mode fades over the whole page at once                                                                      |

## What stays still, and why

- The command palette. It is opened by a key hundreds of times a day.
- Anything the keys move: the highlight in a list, menus opened with Enter. They are there at once. Closing keeps its short fade.
- A list while someone types in its search. Rows that run about under the letters cannot be read.
- Turning a page in a table. Other rows, not the same ones in another place.
- From one order to the next while the panel is open. People go through twenty of them.
- Slider, resizable and drawer under the finger. They follow it, anything more is lag.
- The value in a select, a number field and an OTP. Someone is reading or typing it.
- The single rows of a long list (a table over 12 rows, other lists over 60). A row that moves makes the browser look at every cell in it again: with 25 rows a sort took twice as long to show. The list fades in as one instead.
- Card, table, breadcrumb, description-list, timeline, comment, chart, avatar, kbd, separator. Nothing in them opens or answers a press.

## What moves besides transform and opacity

- Real height, in `Room`, `Presence`, accordion and collapsible. What is under them has to follow, and a stretched text looks broken.
- Width and height of the marks behind tabs and rows. They are placed absolutely, so nothing around them is laid out again.
- Size and place of the navigation-menu's box, for the same reason.
- Width of the sidebar, as above.
- Colours and shadows on hover and press.

The table in Orders takes its new width at once when the panel opens, and a short fade covers the jump. Gliding there would lay out every cell in every frame.

The sidebar changes its width frame by frame. It used to take the new width once and slide the page there, which left an empty strip of sidebar behind the page on one way and cut the words with it on the other. Twelve layouts of a page are the price of a fold that looks right.

## No gloss

No white shine, no gleam going across, no glassy gradient, no shimmer in a skeleton. Depth is matte: a darker side, one soft shadow, a thin edge, a change of tone under the finger.

## Looking at it

After `vp run build`, in `ui/`:

```bash
node tools/motion.mjs lobby,steel dialog,tabs  # sixty frames a second, however slow the machine; a strip in out/ui/motion
node tools/spam.mjs lobby light                # opens, closes half way, turns round, hammers; focus, scroll, leftovers, axe
node tools/pace.mjs steel                      # length of the frames with the processor four times slower
node tools/worst.mjs                           # the longest and emptiest data at 1440 and 360 pixels (#/worst)
node tools/reverse.mjs lobby menubar,dialog    # turns round at every moment, goes to the neighbour, gets no frames at all; then: is it seen?
node tools/heights.mjs                         # dialogs at thirteen window heights: in the middle, and no line where nothing scrolls
node tools/first.mjs dist lobby                 # what the page works before the first picture; TOP=1 names it, RULES=1 the slow styles
node tools/same.mjs <old dist> <new dist>      # every part in two builds, pixel by pixel
```

`PART=1/6` runs a sixth of `reverse.mjs`, which takes about a minute.

A new scene for the film goes into `tools/scenes.mjs`.
