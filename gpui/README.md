# paradise-gpui

Paradise UI for [GPUI](https://gpui.rs), the framework of the Zed editor: 156 parts for desktop apps in Rust, in eight styles, light and dark, all from one set of values shared with the web.

```toml
# .cargo/config.toml
[registries.paradise]
index = "sparse+https://ui.paradiseperkasa.com/cargo/"

# Cargo.toml
[dependencies]
gpui = { version = "=0.3.0", default-features = false }
gpui_platform = { version = "=0.3.0", default-features = false, features = [
  "font-kit",
  "wayland",
  "x11",
] }
paradise-gpui = { version = "0.1.2", registry = "paradise" }
```

```rust
use gpui::prelude::*;
use gpui::{Context, Render, Window, WindowOptions, div};
use paradise_gpui::{self as ui, Button, Look};

struct Hello;
impl Render for Hello {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().p_8().child(Button::new("send", "Send order").on_click(|_, _, _| println!("sent")))
    }
}
fn main() {
    gpui_platform::application().run(|cx| {
        ui::init(Look::default(), cx).expect("the fonts of Paradise UI");
        ui::open(WindowOptions::default(), cx, |_, cx| cx.new(|_| Hello)).detach_and_log_err(cx);
    });
}
```

Button, icon button, text input, checkbox, switch, radio group, select, card, badge, alert, dialog, popover, menu, tooltip, tabs, list, table, pagination, progress, spinner, toast, sidebar and title bar. Also accordion, avatar, breadcrumb, empty, field, skeleton, separator, kbd, link, tag, stat, description list, collapsible, toggle, toggle group, button group, segmented control, input group, number field, OTP field, slider, textarea, alert dialog, drawer, context menu, toolbar, scroll area, menubar, navigation menu, command, combobox, autocomplete, calendar, date picker, time field, form, file item, file upload, color picker, preview card, timeline, tree, chart, meter, heatmap, data table, copy button, theme switcher, user menu, save bar, bottom bar, filter bar, column chooser, carousel, gallery, lightbox, file preview, image compare, code block, diff view, chat bubble, chat composer, comment, reactions, notification list, upload dock, month calendar, gantt, sortable list, kanban, bento, editable table and resizable. Also the ten loaders, pipe progress, pipe frame, drawn tick, glyph and count-up; push, hold and guard buttons, key bank, magnetic pill, press checkbox, rocker and toggle switches, sound key, download morph button, slide unlock, pull cord, spring tabs and throttle lever; ball valve, bolt ring, breaker panel, bubble slider, code lock, drum picker, pressure gauge, range faders, ratchet dial, roll stepper, rotary knob, stepper, list rows, top bar, shutter dialog and dock; and the showpieces: card fan, card stack, card inspector, tactile card, tilt card, tear ticket, stamp pad, swipe deck, drawer stack, medal reveal, paper tray, drag to bin, story player, flip book and pack opening. Each has a picture and its Rust at https://ui.paradiseperkasa.com/#/gpui.

- `theme::change(cx, |look| look.style = StyleId::Pop)` changes every window at once. `theme::adjust` puts values of your own on top, such as the colour of your company. `theme::calm` takes the movement away.
- A long list comes in numbered pages: give the table `.pages(Pagination::new("pages", page, total, 10))` and its `ListState` the rows of one page, which `page_rows` counts. Under a `List` put the `Pagination` yourself.
- The fonts (Archivo, Plus Jakarta Sans, Geist Mono) and the icons are in the crate. Nothing has to be installed.
- Rust 1.100 or newer. On Linux also a C compiler, pkg-config and the development files of fontconfig, xkbcommon, xcb and Wayland.

## Screens

The web's screens are here too: dashboard, orders, inbox, library, product, quotation, workspace, settings, sign-in, the pipe spec, wallpaper and work item cards, and twelve loading screens. They are examples, so the crate you install stays the parts alone. In a clone of the repository:

```sh
cd gpui
cargo run --example screens                     # the dashboard; its sidebar goes to the others
cargo run --example screens -- quotation        # one screen
cargo run --example screens -- ../shots all     # pictures of all of them, no display needed
```

To use one, copy its file from `examples/screens/` into your app, and `app_shell.rs` if it imports it. The data in them is invented and sits at the top of each file. The links between screens do nothing until your app sets the `Navigator` global of `app_shell.rs`.

## What it does not do

There is no reader of PDF and no video or sound player in GPUI, so `FilePreview` offers those as files, and `Gallery` and `Lightbox` take pictures only. It makes no sounds, so `SoundKey` only holds the choice for your app to use. Elements and pictures cannot be turned, tilted or scaled there, so cards, pages and wrappers that turn or bend on the web move flat. The page of the parts says under each one what else differs from the web.

## What was tried and what not

On Linux: every part in every style, with the pointer and with the keys, and a real window. Not tried yet: a window on Windows or a Mac, a screen reader, and writing Chinese or Japanese. GPUI is before its version 1.0. This crate holds to one version of it exactly, so raise the two together.

## Licence

MIT with the Commons Clause, see `LICENSE`: use it in your own apps, also in those you sell, but do not sell the library itself. What it stands on is in `THIRD-PARTY.md`.
