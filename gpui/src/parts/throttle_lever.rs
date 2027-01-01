use super::key_paint::{CapTone, Haul, ground_shadow, haul, housing, plate_shadow, rib, round, slot_shadow};
use crate::Theme;
use crate::colour::{hex, mix, shadow};
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, Bounds, ElementId, FontWeight, Pixels, SharedString, Window, div, px};
use gpui_base::{ElementExt as _, transition};
use std::rc::Rc;

/// Half the way of the grip, and of the arm where it comes out of the slot: it turns on an axle below the plate.
const REACH: f32 = 66.;
const ROOT: f32 = 40.;
const HIGH: f32 = 212.;

#[derive(Default)]
struct Lever {
    at: Bounds<Pixels>,
    pulled: Option<f32>,
    from: f32,
}

/// A lever in a gate, for a few steps that go up: speed, priority, how much of something. It falls into the notch it is
/// nearest to. You keep the value.
#[derive(IntoElement)]
pub struct ThrottleLever {
    id: ElementId,
    label: SharedString,
    steps: Vec<(SharedString, SharedString)>,
    value: SharedString,
    tone: CapTone,
    disabled: bool,
    on_change: Option<super::base::Give<SharedString>>,
}
/// The notch a share of the way, from 0 at the bottom to 1 at the top, is nearest to.
fn notch(share: f32, last: usize) -> usize {
    (share.clamp(0., 1.) * last as f32).round() as usize
}
impl ThrottleLever {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            steps: vec![],
            value: SharedString::default(),
            tone: CapTone::Red,
            disabled: false,
            on_change: None,
        }
    }
    /// From the lowest to the highest.
    pub fn step(mut self, value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        self.steps.push((value.into(), label.into()));
        self
    }
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = value.into();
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
    pub fn on_change(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for ThrottleLever {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let p = self.tone.paint(&t);
        let state = window.use_keyed_state((self.id.clone(), "lever"), cx, |_, _| Lever::default());
        let last = self.steps.len().saturating_sub(1);
        let at = self.steps.iter().position(|s| s.0 == self.value).unwrap_or(0);
        let share = if last > 0 { at as f32 / last as f32 } else { 0. };
        let x = match state.read(cx).pulled {
            Some(x) => {
                hold((self.id.clone(), "x"), x, 0., window, cx);
                x
            }
            None => spring((self.id.clone(), "x"), share, 520., 0.003, window, cx),
        };
        // From -1 to 1, and what an arm on an axle makes of it: least lift at the ends.
        let turned = x * 2. - 1.;
        let lift = (1. - (turned * 0.72).powi(2)).max(0.).sqrt();
        let (far, near) = (-turned * REACH, -turned * ROOT);
        let scale = 0.95 + lift * 0.05;
        let (mid, left) = (HIGH / 2., 42.);
        let grip_y = mid + far - lift * 5.;
        let (gw, gh) = (54. * scale, 34. * scale);
        let grip_corner = round(&t, 1., 5., 12.);
        let arm = div()
            .absolute()
            .left(px(left - 5.))
            .w(px(10.))
            .top(px(grip_y.min(mid + near)))
            .h(px((grip_y - mid - near).abs()))
            .bg(hex(0x6d7078))
            .shadow(vec![shadow(3., 0., 0., 0., hex(0x7d818a), true), shadow(-2., 0., 0., 0., hex(0x565960), true)]);
        let ground = div()
            .absolute()
            .left(px(left - 24.))
            .top(px(mid + far + lift * 7. - 14.))
            .w(px(48.))
            .h(px(28.))
            .rounded(px(10.))
            .shadow(ground_shadow(&t, 1.));
        let grip = div()
            .absolute()
            .left(px(left - gw / 2.))
            .top(px(grip_y - gh / 2.))
            .w(px(gw))
            .h(px(gh))
            .child(
                div()
                    .absolute()
                    .left_0()
                    .right_0()
                    .top(px(9.))
                    .bottom(px(-7.))
                    .rounded(grip_corner)
                    .bg(p.wall)
                    .shadow(vec![shadow(0., -2., 0., 0., p.foot, true)]),
            )
            .child(
                div()
                    .absolute()
                    .inset_0()
                    .flex()
                    .flex_col()
                    .items_center()
                    .justify_center()
                    .gap(px(4.))
                    .rounded(grip_corner)
                    .bg(p.cap)
                    .shadow(vec![shadow(0., 1., 0., 0., p.rim, true), shadow(0., -1., 0., 0., p.dim, true)])
                    .children((0..3).map(|_| rib(&p, 28., 2.5))),
            );
        let fore = t.colours.foreground;
        let marks: Vec<_> = self
            .steps
            .iter()
            .enumerate()
            .map(|(i, (value, label))| {
                let y = if last > 0 { (1. - i as f32 / last as f32 * 2.) * REACH } else { 0. };
                let on = i == at;
                let lit = transition((self.id.clone(), value.clone()), if on { 1_f32 } else { 0. }, t.fast(), window, cx);
                div()
                    .absolute()
                    .top(px(mid + y - 8.))
                    .left(px(74.))
                    .flex()
                    .items_center()
                    .gap(px(8.))
                    .h(px(16.))
                    .child(div().w(px(12.)).h(px(3.)).rounded_full().bg(mix(h.line, fore, lit)))
                    .child(
                        div()
                            .text_size(px(12.))
                            .line_height(px(12.))
                            .whitespace_nowrap()
                            .font_weight(if on { FontWeight::EXTRA_BOLD } else { FontWeight::SEMIBOLD })
                            .text_color(if on { fore } else { fore.opacity(0.75) })
                            .child(label.clone()),
                    )
            })
            .collect();
        let values: Vec<SharedString> = self.steps.iter().map(|s| s.0.clone()).collect();
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let corner = round(&t, 1.2, 4., 14.);
        let live = !self.disabled;
        let go: Rc<dyn Fn(usize, &mut Window, &mut App)> = {
            let then = self.on_change.clone();
            Rc::new(move |i, window, cx| {
                if let Some(value) = values.get(i)
                    && i != at
                    && let Some(then) = &then
                {
                    then(value, window, cx)
                }
            })
        };
        let (measure, keys) = (state.clone(), go.clone());
        let spoken = self.steps.get(at).map_or_else(String::new, |s| format!("{}: {}", self.label, s.1));
        let plate = div()
            .id(self.id.clone())
            .role(gpui::Role::Slider)
            .aria_label(spoken)
            .aria_numeric_value(at as f64)
            .aria_min_numeric_value(0.)
            .aria_max_numeric_value(last as f64)
            .relative()
            .flex_none()
            .w(px(160.))
            .h(px(HIGH))
            .rounded(corner)
            .bg(h.body)
            .shadow(plate_shadow(&t, &h))
            .on_prepaint(move |b, _, cx| measure.update(cx, |l, _| l.at = b))
            .map(|d| if live { d.cursor_grab() } else { d.cursor_not_allowed() })
            .when(live, |d| {
                d.track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                    let to = match e.keystroke.key.as_str() {
                        "up" | "right" | "pageup" => (at + 1).min(last),
                        "down" | "left" | "pagedown" => at.saturating_sub(1),
                        "home" => 0,
                        "end" => last,
                        _ => return,
                    };
                    cx.stop_propagation();
                    keys(to, window, cx)
                })
            })
            .child(
                div()
                    .absolute()
                    .top(px(30.))
                    .bottom(px(30.))
                    .left(px(35.))
                    .w(px(14.))
                    .rounded_full()
                    .bg(h.slot)
                    .shadow(slot_shadow()),
            )
            .children(marks)
            .child(arm)
            .child(ground)
            .child(grip)
            .when(ringed, |d| d.child(ring(&t, corner, px(3.))));
        let dragged = state;
        let plate = haul(plate, &(self.id.clone(), "drag").into(), live, window, cx, move |phase, by, window, cx| {
            match phase {
                // Taken by the grip it follows from there. Touched anywhere else on the plate it comes over.
                Haul::Start => {
                    let top = dragged.read(cx).at.top();
                    let touched = (0.5 - (f32::from(by.from.y - top) - HIGH / 2.) / (REACH * 2.)).clamp(0., 1.);
                    let from = if (touched - share).abs() < 26. / (HIGH / 2.) { share } else { touched };
                    dragged.update(cx, |l, _| l.from = from);
                    if from == touched {
                        go(notch(touched, last), window, cx)
                    }
                }
                Haul::Move => {
                    let raw = (dragged.read(cx).from - by.dy / (REACH * 2.)).clamp(0., 1.);
                    let n = notch(raw, last);
                    go(n, window, cx);
                    // The notch holds it: it follows the finger only a part of the way until it jumps to the next.
                    let home = if last > 0 { n as f32 / last as f32 } else { 0. };
                    dragged.update(cx, |l, cx| {
                        l.pulled = Some(home + (raw - home) * 0.45);
                        cx.notify();
                    })
                }
                Haul::End => {
                    if by.moved && by.vy.abs() > 900. {
                        go(if by.vy < 0. { last } else { 0 }, window, cx)
                    }
                    dragged.update(cx, |l, cx| (l.pulled, _) = (None, cx.notify()))
                }
            }
        });
        div()
            .flex()
            .flex_col()
            .flex_none()
            .gap(px(10.))
            .when(self.disabled, |d| d.opacity(0.5))
            .child(div().text_size(px(14.)).font_weight(FontWeight::BOLD).child(self.label))
            .child(plate)
    }
}
#[cfg(test)]
mod tests {
    use super::notch;
    #[test]
    fn it_falls_into_the_nearest_notch() {
        assert_eq!(notch(0.4, 3), 1);
        assert_eq!(notch(0.9, 3), 3);
        assert_eq!(notch(-1., 3), 0);
    }
}
