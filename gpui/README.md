# paradise-gpui

Paradise UI for [GPUI](https://gpui.rs), the framework of the Zed editor: 23 parts for desktop apps in Rust, in eight styles, light and dark, all from one set of values shared with the web.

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
paradise-gpui = { version = "0.1.0", registry = "paradise" }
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

Button, icon button, text input, checkbox, switch, radio group, select, card, badge, alert, dialog, popover, menu, tooltip, tabs, list, table, pagination, progress, spinner, toast, sidebar and title bar. Each has a picture and its Rust at https://ui.paradiseperkasa.com/#/gpui.

- `theme::change(cx, |look| look.style = StyleId::Pop)` changes every window at once. `theme::adjust` puts values of your own on top, such as the colour of your company. `theme::calm` takes the movement away.
- A long list comes in numbered pages: give the table `.pages(Pagination::new("pages", page, total, 10))` and its `ListState` the rows of one page, which `page_rows` counts. Under a `List` put the `Pagination` yourself.
- The fonts (Archivo, Plus Jakarta Sans, Geist Mono) and the icons are in the crate. Nothing has to be installed.
- Rust 1.100 or newer. On Linux also a C compiler, pkg-config and the development files of fontconfig, xkbcommon, xcb and Wayland.

## What was tried and what not

On Linux: every part in every style, with the pointer and with the keys, and a real window. Not tried yet: a window on Windows or a Mac, a screen reader, and writing Chinese or Japanese. GPUI is before its version 1.0. This crate holds to one version of it exactly, so raise the two together.

## Licence

MIT with the Commons Clause, see `LICENSE`: use it in your own apps, also in those you sell, but do not sell the library itself. What it stands on is in `THIRD-PARTY.md`.
