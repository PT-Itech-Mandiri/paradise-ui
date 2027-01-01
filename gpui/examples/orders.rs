//! The app that `paradise-ui new --framework gpui` makes, from the same files: `cargo run --example orders`.
#[path = "../../cli/starters/gpui/files/src/app.rs.txt"]
mod app;
#[path = "../../cli/starters/gpui/files/src/data.rs.txt"]
mod data;
#[path = "../../cli/starters/gpui/files/src/look.rs.txt"]
mod look;
#[path = "../../cli/starters/gpui/files/src/orders.rs.txt"]
mod orders;
#[path = "support/shots.rs"]
#[allow(dead_code)]
mod shots;

use app::App;
use gpui::prelude::*;
use gpui::{Bounds, WindowBounds, WindowOptions, px, size};
use paradise_gpui::{self as ui, Look, Mode, StyleId};
use shots::{Shots, headless};

/// Without words it opens the window. With a folder and styles it draws the app and works in it, without a screen.
fn main() {
    let mut args = std::env::args().skip(1);
    if let Some(to) = args.next() {
        return draw(&to, args.next().as_deref().unwrap_or("lobby"));
    }
    gpui_platform::application().run(|cx| {
        ui::init(Look { mode: Mode::Light, ..Look::default() }, cx).expect("the fonts of Paradise UI");
        let options = WindowOptions {
            window_bounds: Some(WindowBounds::Windowed(Bounds::centered(None, size(px(1080.), px(720.)), cx))),
            ..Default::default()
        };
        ui::open(ui::own_title_bar(options), cx, |window, cx| cx.new(|cx| App::new(window, cx))).detach_and_log_err(cx);
        cx.on_window_closed(|cx, _| {
            if cx.windows().is_empty() {
                cx.quit()
            }
        })
        .detach();
    });
}
fn draw(to: &str, styles: &str) {
    std::fs::create_dir_all(to).expect("the folder");
    let mut cx = headless();
    let (mut s, app) = Shots::open(&mut cx, to, (1080., 720.), |window, cx| cx.new(|cx| App::new(window, cx)));
    for style in styles.split(',').map(|id| StyleId::from_id(id).unwrap_or_else(|| panic!("no style {id}"))) {
        for mode in [Mode::Light, Mode::Dark] {
            s.cx.update(|cx| ui::theme::change(cx, |look| (look.style, look.mode) = (style, mode)));
            s.over(700., 5.);
            s.settle(12);
            let name = format!("orders-{}-{}", style.id(), if mode == Mode::Dark { "dark" } else { "light" });
            s.save(&name);
        }
    }
    s.cx.update(|cx| ui::theme::change(cx, |look| (look.style, look.mode) = (StyleId::Lobby, Mode::Light)));
    s.settle(8);
    let orders = s.cx.update(|cx| app.read(cx).orders.clone());
    let dialog = s.cx.update(|cx| orders.read(cx).new.clone());
    // The arrow on is the last thing in the foot of the table.
    s.press(1020., 670.);
    assert_eq!(s.cx.update(|cx| orders.read(cx).page), 2, "the arrow goes to the next page");
    s.save("orders-page-2");
    // "New order" is the last button in the head of the page.
    s.press(990., 124.);
    assert!(s.cx.update(|cx| dialog.read(cx).is_open()), "the button opens the dialog");
    s.settle(4);
    s.keys("enter");
    assert!(s.cx.update(|cx| dialog.read(cx).is_open()), "it stays open without a customer");
    s.save("orders-dialog");
    s.keys("a c m e enter");
    s.settle(12);
    assert!(!s.cx.update(|cx| dialog.read(cx).is_open()), "Enter saves and closes it");
    assert_eq!(s.cx.update(|cx| orders.read(cx).page), 1, "a new order stands on the first page");
    s.save("orders-saved");
    println!("the app works");
}
