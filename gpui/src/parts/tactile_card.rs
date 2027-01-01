use super::show_kit::{Paint, housing};
use crate::motion::spring;
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, MouseButton, Role, SharedString, Window, div, px};
use std::rc::Rc;
use std::time::Duration;

type Then = Rc<dyn Fn(&mut Window, &mut App)>;

/// A slab on springs, for a whole card that is one button: it goes down into its base under the finger and comes up again.
/// Without `on_click` it is only a card.
#[derive(IntoElement)]
pub struct TactileCard {
    id: ElementId,
    label: SharedString,
    tone: Paint,
    disabled: bool,
    body: Vec<AnyElement>,
    on_click: Option<Then>,
}
impl TactileCard {
    /// `label` is read aloud.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), tone: Paint::Navy, disabled: false, body: vec![], on_click: None }
    }
    /// The colour of the strip in its edge.
    pub fn tone(mut self, tone: Paint) -> Self {
        self.tone = tone;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_click(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_click = Some(Rc::new(then));
        self
    }
}
impl ParentElement for TactileCard {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.body.extend(elements);
    }
}
#[derive(Default)]
struct Held {
    down: bool,
    taps: usize,
}
impl RenderOnce for TactileCard {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, s) = (&t.colours, &t.shape);
        let h = housing(&t);
        let live = self.on_click.is_some() && !self.disabled;
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let held = window.use_keyed_state((self.id.clone(), "held"), cx, |_, _| Held::default());
        let (down, taps) = {
            let h = held.read(cx);
            (h.down, h.taps)
        };
        // A key goes down and comes up by itself.
        let tapped = taps > 0
            && crate::motion::since((self.id.clone(), "tap"), taps, Duration::from_millis(110), window, cx)
                < Duration::from_millis(110);
        let press = spring((self.id.clone(), "press"), if (down || tapped) && live { 1_f32 } else { 0. }, 700., 0.005, window, cx);
        let corner = s.r_box.min(px(18.)).max(px(3.));
        let set = |to: bool| {
            let held = held.clone();
            move |cx: &mut App| {
                held.update(cx, |h, cx| {
                    if h.down != to {
                        h.down = to;
                        cx.notify();
                    }
                })
            }
        };
        let (in_, out, away) = (set(true), set(false), set(false));
        let then = self.on_click.clone();
        let keyed = self.on_click;
        let tap = held.clone();
        div()
            .id(self.id)
            .when(live, |d| d.role(Role::Button).track_focus(&focus.tab_stop(true)).cursor_pointer())
            .aria_label(self.label)
            .relative()
            .w_full()
            .pb(px(7.))
            .rounded(corner)
            .when(self.disabled, |d| d.opacity(0.55).cursor_not_allowed())
            // The base it is pressed into.
            .child(div().absolute().left_0().right_0().bottom_0().top(px(16.)).rounded(corner).bg(h.body_dim))
            .child(
                div()
                    .relative()
                    .top(px(press * 5.))
                    .rounded(corner)
                    .bg(c.card)
                    .border_1()
                    .border_color(crate::colour::mix(c.card, gpui::black(), 0.1))
                    .text_color(c.card_foreground)
                    .py(px(20.))
                    .pr(px(20.))
                    .pl(px(28.))
                    // A painted strip let into the edge, to tell the cards apart.
                    .child(div().absolute().top(px(16.)).bottom(px(16.)).left(px(12.)).w(px(6.)).rounded_full().bg(self.tone.colour(&t)))
                    .children(self.body),
            )
            .when(ringed, |d| d.child(ring(&t, corner, px(2.))))
            .on_mouse_down(MouseButton::Left, move |_, _, cx| in_(cx))
            .on_mouse_up(MouseButton::Left, move |_, _, cx| out(cx))
            .on_mouse_up_out(MouseButton::Left, move |_, _, cx| away(cx))
            .when(live, |d| {
                d.on_click(move |e, window, cx| {
                    if let (gpui::ClickEvent::Mouse(_), Some(then)) = (e, &then) {
                        then(window, cx)
                    }
                })
                .on_key_down(move |e, window, cx| {
                    if e.is_held || !matches!(e.keystroke.key.as_str(), "enter" | "space") {
                        return;
                    }
                    cx.stop_propagation();
                    tap.update(cx, |h, cx| {
                        h.taps += 1;
                        cx.notify();
                    });
                    if let Some(then) = &keyed {
                        then(window, cx)
                    }
                })
            })
    }
}
