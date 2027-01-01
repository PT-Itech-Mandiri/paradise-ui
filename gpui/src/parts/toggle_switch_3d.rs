use super::key_paint::{CapTone, Haul, cap_shadow, haul, housing, rib, round, slot_shadow};
use crate::Theme;
use crate::colour::shadow;
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, SharedString, Window, black, div, px};
use std::rc::Rc;

/// How far the cap goes.
const WAY: f32 = 36.;

#[derive(Default)]
struct Slide(Option<f32>);

/// A slide switch: a ribbed cap in a deep slot. Tap it or push it over with the finger. The painted floor of the slot
/// comes into sight behind the cap, and it is on once the cap is past the middle.
#[derive(IntoElement)]
pub struct ToggleSwitch3D {
    id: ElementId,
    label: SharedString,
    silent: bool,
    on: bool,
    tone: CapTone,
    disabled: bool,
    on_change: Option<super::base::Give<bool>>,
}
impl ToggleSwitch3D {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), silent: false, on: false, tone: CapTone::Teal, disabled: false, on_change: None }
    }
    /// Without the words on the screen. They are still read aloud.
    pub fn hide_label(mut self) -> Self {
        self.silent = true;
        self
    }
    pub fn on(mut self, on: bool) -> Self {
        self.on = on;
        self
    }
    /// The paint of the floor that comes into sight.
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
impl RenderOnce for ToggleSwitch3D {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let (cream, tone) = (CapTone::Cream.paint(&t), self.tone.paint(&t));
        let held = window.use_keyed_state((self.id.clone(), "slide"), cx, |_, _| Slide::default());
        let at = match held.read(cx).0 {
            Some(at) => {
                hold((self.id.clone(), "way"), at, 0., window, cx);
                at
            }
            None => spring((self.id.clone(), "way"), if self.on { 1. } else { 0. }, 620., 0.004, window, cx),
        };
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let live = !self.disabled;
        let corner = round(&t, 1.2, 4., 15.);
        let thumb = div()
            .absolute()
            .top(px(3.))
            .left(px(3. + at * WAY))
            .w(px(38.))
            .h(px(33.))
            .flex()
            .items_center()
            .justify_center()
            .gap(px(4.))
            .rounded(round(&t, 1., 3., 11.))
            .bg(cream.cap)
            .shadow(cap_shadow(&cream, 4.))
            .children((0..3).map(|_| rib(&cream, 3., 16.)));
        // The floor comes into sight behind the cap.
        let floor = div()
            .absolute()
            .top_0()
            .bottom_0()
            .left_0()
            .w(px(58. * at.clamp(0., 1.)))
            .rounded(corner)
            .bg(tone.cap)
            .shadow(vec![shadow(0., 3., 3., 0., black().opacity(0.35), true)]);
        let click = self.on_change.clone().filter(|_| live);
        let switch = gpui_base::Switch::new(self.id.clone())
            .track_focus(&focus)
            .checked(self.on)
            .disabled(self.disabled)
            .accessibility_label(self.label.clone())
            .when_some(click.clone(), |d, then| d.on_change(move |on, _, window, cx| then(&on, window, cx)))
            .relative()
            .flex_none()
            .w(px(80.))
            .h(px(44.))
            .rounded(corner)
            .bg(h.slot)
            .shadow(slot_shadow())
            .map(|d| if live { d.cursor_pointer() } else { d.cursor_not_allowed().opacity(0.5) })
            .child(floor)
            // 1 and 0, cut into the floor.
            .child(div().absolute().left(px(18.)).top(px(16.)).w(px(3.)).h(px(12.)).rounded_full().bg(tone.on))
            .child(
                div()
                    .absolute()
                    .right(px(13.))
                    .top(px(16.))
                    .size(px(12.))
                    .rounded_full()
                    .border(px(2.5))
                    .border_color(h.on_slot.opacity(0.75)),
            )
            .child(thumb)
            .when(ringed, |d| d.child(ring(&t, corner, px(3.))));
        let (state, then, on) = (held, self.on_change.clone(), self.on);
        let switch = haul(switch, &(self.id.clone(), "drag").into(), live, window, cx, move |phase, by, window, cx| {
            let from = if on { 1. } else { 0. };
            match phase {
                Haul::Move if by.moved => state.update(cx, |s, cx| {
                    s.0 = Some((from + by.dx / WAY).clamp(-0.06, 1.06));
                    cx.notify();
                }),
                Haul::End => {
                    let Some(at) = state.update(cx, |s, cx| (s.0.take(), cx.notify()).0) else { return };
                    if (at + by.vx * 0.0012 > 0.5) != on
                        && let Some(then) = &then
                    {
                        then(&!on, window, cx)
                    }
                }
                _ => {}
            }
        });
        let to = !self.on;
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(px(12.))
            .child(switch)
            .when(!self.silent, |d| {
                d.child(
                    div()
                        .id((self.id.clone(), "words"))
                        .py(px(12.))
                        .text_size(px(14.))
                        .font_weight(FontWeight::BOLD)
                        .map(|d| if live { d.cursor_pointer() } else { d.cursor_not_allowed().opacity(0.5) })
                        .when_some(click, |d, then| d.on_click(move |_, window, cx| then(&to, window, cx)))
                        .child(self.label),
                )
            })
    }
}
