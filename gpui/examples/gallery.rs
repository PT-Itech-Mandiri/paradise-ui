//! The parts in a window, with the look to change while it runs: `cargo run --example gallery`.
#[path = "support/board.rs"]
#[allow(dead_code)]
mod board;

use board::Board;
use gpui::prelude::*;
use gpui::{Bounds, Context, Entity, Render, TitlebarOptions, Window, WindowBounds, WindowOptions, div, px, size};
use paradise_gpui::{self as ui, AccentId, Button, ButtonSize, ButtonVariant, Look, Mode, StyleId, Theme};

struct Gallery {
    board: Entity<Board>,
}
impl Render for Gallery {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        let one = |id: &'static str, name: &'static str, on: bool| {
            Button::new(id, name).size(ButtonSize::Small).variant(if on {
                ButtonVariant::Outline
            } else {
                ButtonVariant::Ghost
            })
        };
        let line = || div().flex().gap(px(6.));
        div()
            .size_full()
            .flex()
            .flex_col()
            .child(
                div()
                    .flex()
                    .justify_between()
                    .px(px(28.))
                    .pt(px(20.))
                    .child(line().children(StyleId::ALL.map(|s| {
                        one(s.id(), s.name(), t.look.style == s)
                            .on_click(move |_, _, cx| ui::theme::change(cx, |look| look.style = s))
                    })))
                    .child(
                        line()
                            .children(AccentId::ALL.map(|a| {
                                one(a.id(), a.id(), t.look.accent == a)
                                    .on_click(move |_, _, cx| ui::theme::change(cx, |look| look.accent = a))
                            }))
                            .child(one("dark", "Dark", t.dark).on_click(|_, _, cx| {
                                let dark = Theme::of(cx).dark;
                                ui::theme::change(cx, |look| look.mode = if dark { Mode::Light } else { Mode::Dark })
                            })),
                    ),
            )
            .child(self.board.clone())
    }
}
fn main() {
    gpui_platform::application().run(|cx| {
        ui::init(Look::default(), cx).expect("the fonts of Paradise UI");
        let options = WindowOptions {
            window_bounds: Some(WindowBounds::Windowed(Bounds::centered(None, size(px(1180.), px(720.)), cx))),
            titlebar: Some(TitlebarOptions { title: Some("Paradise UI".into()), ..Default::default() }),
            ..Default::default()
        };
        ui::open(options, cx, |window, cx| {
            let board = cx.new(|cx| Board::new(window, cx));
            cx.new(|_| Gallery { board })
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
