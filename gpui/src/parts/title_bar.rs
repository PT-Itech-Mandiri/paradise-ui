use crate::skin::Skin as _;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, Decorations, Div, FontWeight, MouseButton, Role, SharedString, Stateful, TitlebarOptions, Window, WindowControlArea, WindowDecorations, WindowOptions, div, point, px};
use std::cell::Cell;
use std::rc::Rc;

/// What a window needs to be told so that a [`TitleBar`] can take the place of the bar of the system.
pub fn own_title_bar(options: WindowOptions) -> WindowOptions {
    let title = options.titlebar.as_ref().and_then(|bar| bar.title.clone());
    WindowOptions {
        titlebar: Some(TitlebarOptions {
            title,
            appears_transparent: true,
            traffic_light_position: Some(point(px(12.), px(10.))),
        }),
        window_decorations: Some(WindowDecorations::Client),
        app_owns_titlebar_drag: true,
        ..options
    }
}
/// The bar of the window in the colours of the look: move it, press it twice, close it. Open the window with
/// [`own_title_bar`]. On a Mac the system draws its three buttons over it. On Linux, where the desktop wants its own bar, it
/// shows no buttons.
#[derive(IntoElement)]
pub struct TitleBar {
    title: SharedString,
    children: Vec<AnyElement>,
    buttons: Option<bool>,
}
impl TitleBar {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self { title: title.into(), children: vec![], buttons: None }
    }
    /// Shows the buttons of the window or leaves them out, whatever the system says. On a Mac they are always its own.
    pub fn buttons(mut self, shown: bool) -> Self {
        self.buttons = Some(shown);
        self
    }
}
/// Buttons or tabs before the ones of the window.
impl ParentElement for TitleBar {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(more);
    }
}
const MAC: bool = cfg!(target_os = "macos");
const WINDOWS: bool = cfg!(target_os = "windows");

impl RenderOnce for TitleBar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        if window.is_fullscreen() {
            return div().into_any_element();
        }
        let ours =
            self.buttons.unwrap_or_else(|| WINDOWS || matches!(window.window_decorations(), Decorations::Client { .. }));
        // The window starts to move with the first movement, not with the press, or a second press would never come.
        let held = window.use_keyed_state("title-bar", cx, |_, _| Rc::new(Cell::new(false))).read(cx).clone();
        let (down, up, go) = (held.clone(), held.clone(), held);
        let ink = if window.is_window_active() { c.foreground } else { c.muted_foreground };
        let can = window.window_controls();
        let max = window.is_maximized();
        div()
            .id("title-bar")
            .role(Role::TitleBar)
            .window_control_area(WindowControlArea::Drag)
            .flex()
            .flex_none()
            .items_center()
            .w_full()
            .h(px(if WINDOWS { 32. } else { 36. }))
            .border_b_1()
            .border_color(c.border)
            .bg(c.background)
            .text_color(ink)
            .text_size(m.fs_small)
            .on_mouse_down(MouseButton::Left, move |_, _, _| down.set(true))
            .on_mouse_up(MouseButton::Left, move |_, _, _| up.set(false))
            .on_mouse_move(move |e, window, _| {
                if go.get() && e.dragging() {
                    go.set(false);
                    window.start_window_move();
                }
            })
            .on_click(|e, window, _| {
                if e.click_count() == 2 && !WINDOWS {
                    if MAC { window.titlebar_double_click() } else { window.zoom_window() }
                }
            })
            // Room for the three buttons of a Mac.
            .when(MAC, |d| d.pl(px(80.)))
            .child(
                div()
                    .flex_1()
                    .min_w_0()
                    .px(px(12.))
                    .truncate()
                    .font_weight(FontWeight::MEDIUM)
                    .child(self.title),
            )
            .children(self.children)
            .when(ours && !MAC, |d| {
                d.child(
                    div()
                        .flex()
                        .items_center()
                        .h_full()
                        .when(!WINDOWS, |d| d.gap(px(8.)).px(px(10.)))
                        .when(can.minimize, |d| {
                            d.child(button("Minimise", Icon::Minus, WindowControlArea::Min, &t, |w| w.minimize_window()))
                        })
                        .when(can.maximize, |d| {
                            let (name, icon) = if max { ("Restore", Icon::Copy) } else { ("Maximise", Icon::Square) };
                            d.child(button(name, icon, WindowControlArea::Max, &t, |w| w.zoom_window()))
                        })
                        .child(button("Close", Icon::X, WindowControlArea::Close, &t, |w| w.remove_window())),
                )
            })
            .into_any_element()
    }
}
/// On Windows the system does what the button is for, so that its menu of places for a window comes too.
fn button(name: &'static str, icon: Icon, area: WindowControlArea, t: &Theme, then: fn(&mut Window)) -> Stateful<Div> {
    let c = &t.colours;
    let (over, over_ink) =
        if area == WindowControlArea::Close { (c.destructive, c.background) } else { (c.accent, c.accent_foreground) };
    div()
        .id(name)
        .role(Role::Button)
        .aria_label(name)
        .occlude()
        .window_control_area(area)
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .map(|d| if WINDOWS { d.w(px(46.)).h_full() } else { d.size(px(24.)).rounded_full().bg(c.muted) })
        .line(px(0.), c.border)
        .hover(move |d| d.bg(over).text_color(over_ink))
        .on_mouse_down(MouseButton::Left, |_, _, cx| cx.stop_propagation())
        .when(!WINDOWS, |d| d.on_click(move |_, window, _| then(window)))
        .child(icon.size(px(14.)))
}
