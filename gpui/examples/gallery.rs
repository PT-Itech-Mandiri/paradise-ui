//! The parts in a window, with the look to change while it runs: `cargo run --example gallery`.
#[path = "support/basics.rs"]
mod basics;
#[path = "support/board.rs"]
#[allow(dead_code)]
mod board;
#[path = "support/boards.rs"]
mod boards;
#[path = "support/texts.rs"]
mod texts;
#[path = "support/controls.rs"]
mod controls;
#[path = "support/data.rs"]
mod data;
#[path = "support/demo.rs"]
mod demo;
#[path = "support/everyday.rs"]
mod everyday;
#[path = "support/dials.rs"]
mod dials;
#[path = "support/keys.rs"]
mod keys;
#[path = "support/loaders.rs"]
mod loaders;
#[path = "support/shows.rs"]
mod shows;
#[path = "support/flows.rs"]
mod flows;
#[path = "support/records.rs"]
mod records;

use board::Board;
use demo::Demo;
use gpui::prelude::*;
use gpui::{AnyView, Bounds, Context, Entity, Render, TitlebarOptions, Window, WindowBounds, WindowOptions, div, px, size};
use paradise_gpui::{
    self as ui, AccentId, Button, ButtonSize, ButtonVariant, List, ListLine, ListState, Look, Mode, StyleId, Theme,
};
use std::rc::Rc;

struct Gallery {
    board: Entity<Board>,
    names: Rc<Vec<&'static str>>,
    demos: Vec<Demo>,
    list: Entity<ListState>,
    /// The view of the line that is chosen, made when it is chosen first.
    shown: Option<(usize, AnyView)>,
}
impl Gallery {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let demos = everyday::demos();
        let names: Vec<_> = std::iter::once("first parts").chain(demos.iter().map(|d| d.name)).collect();
        let list = cx.new(|cx| {
            let mut list = ListState::new(names.len(), cx);
            list.choose(Some(0), cx);
            list
        });
        cx.observe(&list, |_, _, cx| cx.notify()).detach();
        Self { board: cx.new(|cx| Board::new(window, cx)), names: Rc::new(names), demos, list, shown: None }
    }
    fn page(&mut self, window: &mut Window, cx: &mut Context<Self>) -> AnyView {
        let at = self.list.read(cx).chosen().unwrap_or(0);
        if at == 0 {
            return self.board.clone().into();
        }
        if self.shown.as_ref().is_none_or(|(shown, _)| *shown != at) {
            self.shown = Some((at, (self.demos[at - 1].make)(window, cx)));
        }
        self.shown.as_ref().map(|(_, view)| view.clone()).expect("just made")
    }
}
impl Render for Gallery {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = self.page(window, cx);
        let first = self.list.read(cx).chosen().unwrap_or(0) == 0;
        let names = self.names.clone();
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
            .child(
                div()
                    .flex()
                    .flex_1()
                    .min_h_0()
                    .child(
                        div()
                            .w(px(200.))
                            .flex_none()
                            .p(px(12.))
                            .child(List::new(&self.list, "Parts", move |i, _, _| ListLine::new(names[i]))),
                    )
                    .child(
                        div()
                            .id("page")
                            .flex_1()
                            .min_w_0()
                            .overflow_scroll()
                            .when(!first, |d| d.p(px(28.)))
                            .child(page),
                    ),
            )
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
        ui::open(options, cx, |window, cx| cx.new(|cx| Gallery::new(window, cx)))
        .detach_and_log_err(cx);
        cx.on_window_closed(|cx, _| {
            if cx.windows().is_empty() {
                cx.quit()
            }
        })
        .detach();
    });
}
