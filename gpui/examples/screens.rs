//! The screens in a window: `cargo run --example screens`, or `-- dashboard` for one. With a folder it draws every screen
//! without a display and works in them: `cargo run --example screens -- <folder> <style,style|all> [screen,screen]`.
#[path = "screens/app_shell.rs"]
mod app_shell;
#[path = "screens/dashboard.rs"]
mod dashboard;
#[path = "screens/inbox.rs"]
mod inbox;
#[path = "screens/library.rs"]
mod library;
#[path = "screens/loading.rs"]
mod loading;
#[path = "screens/orders.rs"]
mod orders;
#[path = "screens/pipe_spec_card.rs"]
mod pipe_spec_card;
#[path = "screens/product.rs"]
mod product;
#[path = "screens/quotation.rs"]
mod quotation;
#[path = "screens/settings.rs"]
mod settings;
#[path = "support/shots.rs"]
#[allow(dead_code)]
mod shots;
#[path = "screens/sign_in.rs"]
mod sign_in;
#[path = "screens/wallpaper_card.rs"]
mod wallpaper_card;
#[path = "screens/work_item_row.rs"]
mod work_item_row;
#[path = "screens/workspace.rs"]
mod workspace;

use app_shell::Navigator;
use gpui::prelude::*;
use gpui::{AnyView, App, Bounds, Context, Render, Window, WindowBounds, WindowOptions, div, px, size};
use paradise_gpui::{self as ui, Look, Mode, StyleId};
use shots::{Shots, headless};
use std::rc::Rc;
use std::time::Duration;

/// Each screen: its name, the size of its picture and what makes it.
type Screen = (&'static str, (f32, f32), fn(&mut Window, &mut App) -> AnyView);
fn view<V: Render>(window: &mut Window, cx: &mut App, make: fn(&mut Window, &mut Context<V>) -> V) -> AnyView {
    cx.new(|cx| make(window, cx)).into()
}
const SCREENS: &[Screen] = &[
    ("dashboard", (1280., 2150.), |w, cx| view(w, cx, dashboard::Dashboard::new)),
    ("orders", (1280., 800.), |w, cx| view(w, cx, orders::Orders::new)),
    ("product", (1280., 1300.), |w, cx| view(w, cx, product::Product::new)),
    ("inbox", (1280., 800.), |w, cx| view(w, cx, inbox::Inbox::new)),
    ("quotation", (1280., 1900.), |w, cx| view(w, cx, quotation::Quotation::new)),
    ("settings", (1280., 900.), |w, cx| view(w, cx, settings::Settings::new)),
    ("sign-in", (1280., 800.), |w, cx| view(w, cx, sign_in::SignIn::new)),
    ("workspace", (1280., 1500.), |w, cx| view(w, cx, workspace::Workspace::new)),
    ("pipe-spec-card", (512., 900.), |w, cx| view(w, cx, pipe_spec_card::PipeSpecCard::new)),
    ("wallpaper-card", (512., 700.), |w, cx| view(w, cx, wallpaper_card::WallpaperCard::new)),
    ("work-item-row", (1280., 420.), |w, cx| view(w, cx, work_item_row::WorkItemList::new)),
    ("library", (1280., 1900.), |w, cx| view(w, cx, library::Library::new)),
    ("loading-bar", (960., 640.), |_, cx| loading(loading::Kind::Bar, cx)),
    ("loading-app", (960., 640.), |_, cx| loading(loading::Kind::App, cx)),
    ("loading-logo", (960., 640.), |_, cx| loading(loading::Kind::Logo, cx)),
    ("loading-circle", (960., 640.), |_, cx| loading(loading::Kind::Circle, cx)),
    ("loading-count", (960., 640.), |_, cx| loading(loading::Kind::Count, cx)),
    ("loading-outline", (960., 640.), |_, cx| loading(loading::Kind::Outline, cx)),
    ("loading-steps", (960., 640.), |_, cx| loading(loading::Kind::Steps, cx)),
    ("loading-welcome", (960., 640.), |_, cx| loading(loading::Kind::Welcome, cx)),
    ("loading-gauge", (960., 640.), |_, cx| loading(loading::Kind::Gauge, cx)),
    ("loading-bolts", (960., 640.), |_, cx| loading(loading::Kind::Bolts, cx)),
    ("loading-fill", (960., 640.), |_, cx| loading(loading::Kind::Fill, cx)),
    ("loading-loop", (960., 640.), |_, cx| loading(loading::Kind::Loop, cx)),
];

/// A loading screen as it stands with nothing known yet, or 62 of 100 for the pictures.
fn loading(kind: loading::Kind, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let mut one = loading::Loading::new(kind, cx);
        one.value(Some(62.), cx);
        one
    })
    .into()
}

/// In the window a loading screen runs: nothing known, then a value that climbs, then ready.
fn run(view: &AnyView, cx: &mut App) {
    let Ok(one) = view.clone().downcast::<loading::Loading>() else { return };
    one.update(cx, |one, cx| one.value(None, cx));
    cx.spawn(async move |cx| {
        cx.background_executor().timer(Duration::from_secs(3)).await;
        for value in (0..=100).step_by(4) {
            cx.background_executor().timer(Duration::from_millis(160)).await;
            one.update(cx, |one, cx| one.value(Some(value as f32), cx));
        }
        cx.background_executor().timer(Duration::from_millis(600)).await;
        one.update(cx, |one, cx| one.done(cx));
    })
    .detach();
}

/// The screen that is shown. The links of the screens change it.
struct Shown(AnyView);
impl Render for Shown {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(self.0.clone())
    }
}
fn screen(name: &str) -> &'static Screen {
    SCREENS.iter().find(|s| s.0 == name).unwrap_or_else(|| panic!("no screen {name}"))
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match args.first() {
        Some(to) if to.contains('/') || to.contains('.') => {
            draw(to, args.get(1).map_or("lobby", String::as_str), args.get(2).map(String::as_str))
        }
        first => open(first.map_or("dashboard", String::as_str).to_string()),
    }
}
fn open(first: String) {
    gpui_platform::application().run(move |cx| {
        ui::init(Look { mode: Mode::Light, ..Look::default() }, cx).expect("the fonts of Paradise UI");
        let options = WindowOptions {
            window_bounds: Some(WindowBounds::Windowed(Bounds::centered(None, size(px(1280.), px(800.)), cx))),
            ..Default::default()
        };
        ui::open(options, cx, move |window, cx| {
            let one = (screen(&first).2)(window, cx);
            run(&one, cx);
            let shown = cx.new(|_| Shown(one));
            let to = shown.clone();
            cx.set_global(Navigator(Rc::new(move |name, window, cx| {
                if let Some(next) = SCREENS.iter().find(|s| s.0 == name) {
                    let next = (next.2)(window, cx);
                    run(&next, cx);
                    to.update(cx, |shown, cx| {
                        shown.0 = next;
                        cx.notify();
                    });
                }
            })));
            shown
        })
        .detach_and_log_err(cx);
        cx.on_window_closed(|cx, _| {
            if cx.windows().is_empty() {
                cx.quit()
            }
        })
        .detach();
    });
}
fn draw(to: &str, styles: &str, only: Option<&str>) {
    std::fs::create_dir_all(to).expect("the folder");
    let styles: Vec<StyleId> = match styles {
        "all" => StyleId::ALL.to_vec(),
        some => some.split(',').map(|id| StyleId::from_id(id).unwrap_or_else(|| panic!("no style {id}"))).collect(),
    };
    let mut cx = headless();
    for (name, size, make) in SCREENS {
        if only.is_some_and(|only| !only.split(',').any(|o| o == *name)) {
            continue;
        }
        let (mut s, _) = Shots::open(&mut cx, to, *size, |window, cx| {
            let one = make(window, cx);
            cx.new(|_| Shown(one))
        });
        // What loads by itself has loaded.
        s.settle(40);
        for style in &styles {
            for mode in [Mode::Light, Mode::Dark] {
                s.cx.update(|cx| ui::theme::change(cx, |look| (look.style, look.mode) = (*style, mode)));
                s.settle(14);
                s.save(&format!("{name}-{}-{}", style.id(), if mode == Mode::Dark { "dark" } else { "light" }));
            }
        }
        s.cx.update(|cx| ui::theme::change(cx, |look| *look = Look { mode: Mode::Light, ..Look::default() }));
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_page_of_the_sidebar_has_a_screen() {
        for (id, ..) in super::app_shell::PAGES {
            assert!(super::SCREENS.iter().any(|s| s.0 == id), "no screen for {id}");
        }
    }
}
