use super::key_paint::{CapTone, Haul, haul, housing, plate_shadow, round, slot_shadow};
use crate::Theme;
use crate::colour::{hex, shadow};
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, SharedString, Window, black, div, px};
use std::rc::Rc;

/// How far it tips to each side, and how much its two faces are bent towards each other, in degrees.
const TILT: f32 = 15.;
const BEND: f32 = 8.;
/// A face that looks up gets the light, one that looks down lies in the shade.
fn shade(deg: f32) -> f32 {
    (0.2 - deg / (TILT + BEND) * 0.2).clamp(0., 0.42)
}

#[derive(Default)]
struct Rock(Option<f32>);

/// The mains switch of a machine: a rocker with two faces on one axle, in a frame. Press it, or rock it over with the
/// finger. The bar on the upper face is a lamp and shines when it is on.
#[derive(IntoElement)]
pub struct RockerSwitch {
    id: ElementId,
    label: SharedString,
    hint: Option<SharedString>,
    on: bool,
    tone: CapTone,
    disabled: bool,
    on_change: Option<super::base::Give<bool>>,
}
impl RockerSwitch {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), hint: None, on: false, tone: CapTone::Ink, disabled: false, on_change: None }
    }
    /// One line under the name, such as what it feeds.
    pub fn hint(mut self, hint: impl Into<SharedString>) -> Self {
        self.hint = Some(hint.into());
        self
    }
    pub fn on(mut self, on: bool) -> Self {
        self.on = on;
        self
    }
    pub fn tone(mut self, tone: CapTone) -> Self {
        self.tone = tone;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for RockerSwitch {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let p = self.tone.paint(&t);
        let held = window.use_keyed_state((self.id.clone(), "rock"), cx, |_, _| Rock::default());
        let tip = match held.read(cx).0 {
            Some(at) => {
                hold((self.id.clone(), "tip"), at, 0., window, cx);
                at
            }
            None => spring((self.id.clone(), "tip"), if self.on { 1. } else { 0. }, 780., 0.004, window, cx),
        };
        let deg = (tip * 2. - 1.) * TILT;
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let live = !self.disabled;
        let corner = round(&t, 0.7, 3., 8.);

        // The end that stands out is the longer one to look at, and the lower one shows its side.
        let (upper, lower) = (34. + 3. * (1. - tip), 34. + 3. * tip);
        let top = 3. + upper + lower;
        let side = div()
            .absolute()
            .left(px(4.))
            .right(px(4.))
            .top(px(top - 1.))
            .h(px((11. * (0.2 + tip * 0.8)).min(87. - top).max(1.5)))
            .rounded(px(3.))
            .bg(p.foot);
        let lamp = div().w(px(4.)).h(px(16.)).rounded_full().map(|d| {
            if self.on {
                d.bg(hex(0x7fe0a2)).shadow(vec![shadow(0., 0., 7., 0., hex(0x4fc97b), false)])
            } else {
                d.bg(p.foot)
            }
        });
        let face = |high: f32, edge| {
            div()
                .relative()
                .flex()
                .items_center()
                .justify_center()
                .h(px(high))
                .w_full()
                .bg(p.cap)
                .shadow(vec![shadow(0., 1., 0., 0., edge, true)])
        };
        let rocker = div()
            .absolute()
            .left(px(3.))
            .right(px(3.))
            .top(px(3.))
            .flex()
            .flex_col()
            .child(
                face(upper, p.rim)
                    .rounded_t(px(4.))
                    .child(lamp)
                    .child(div().absolute().inset_0().rounded_t(px(4.)).bg(black().opacity(shade(deg - BEND)))),
            )
            .child(
                face(lower, p.dim)
                    .rounded_b(px(4.))
                    .child(div().size(px(12.)).rounded_full().border(px(2.5)).border_color(p.on.opacity(0.6)))
                    .child(div().absolute().inset_0().rounded_b(px(4.)).bg(black().opacity(shade(deg + BEND)))),
            );
        let click = self.on_change.clone().filter(|_| live);
        let switch = gpui_base::Switch::new(self.id.clone())
            .track_focus(&focus)
            .checked(self.on)
            .disabled(self.disabled)
            .accessibility_label(self.label.clone())
            .when_some(click.clone(), |d, then| d.on_change(move |on, _, window, cx| then(&on, window, cx)))
            .relative()
            .flex_none()
            .w(px(52.))
            .h(px(88.))
            .rounded(corner)
            .bg(h.slot)
            .shadow(slot_shadow())
            .map(|d| if live { d.cursor_pointer() } else { d.cursor_not_allowed().opacity(0.5) })
            .child(side)
            .child(rocker)
            .when(ringed, |d| d.child(ring(&t, corner, px(3.))));
        let (state, then, on) = (held, self.on_change.clone(), self.on);
        let switch = haul(switch, &(self.id.clone(), "drag").into(), live, window, cx, move |phase, by, window, cx| {
            match phase {
                Haul::Move if by.moved => state.update(cx, |r, cx| {
                    r.0 = Some((if on { 1. } else { 0. } - by.dy / 46.).clamp(0., 1.));
                    cx.notify();
                }),
                Haul::End => {
                    let Some(at) = state.update(cx, |r, cx| (r.0.take(), cx.notify()).0) else { return };
                    if (at > 0.5) != on
                        && let Some(then) = &then
                    {
                        then(&!on, window, cx)
                    }
                }
                _ => {}
            }
        });
        let words = div()
            .id((self.id.clone(), "words"))
            .flex()
            .flex_col()
            .gap(px(2.))
            .py(px(8.))
            .child(div().text_size(px(14.)).line_height(px(20.)).font_weight(FontWeight::BOLD).child(self.label.clone()))
            .when_some(self.hint, |d, hint| {
                d.child(div().text_size(px(12.)).line_height(px(16.)).text_color(t.colours.foreground.opacity(0.75)).child(hint))
            })
            .map(|d| if live { d.cursor_pointer() } else { d.cursor_not_allowed().opacity(0.5) });
        let to = !self.on;
        let words = words.when_some(click, |d, then| d.on_click(move |_, window, cx| then(&to, window, cx)));
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(px(14.))
            .child(
                div()
                    .flex()
                    .rounded(round(&t, 1., 4., 12.))
                    .p(px(7.))
                    .pb(px(9.))
                    .bg(h.body)
                    .shadow(plate_shadow(&t, &h))
                    .child(switch),
            )
            .child(words)
    }
}
