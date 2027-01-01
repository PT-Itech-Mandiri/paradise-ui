use super::base::{Give, figures};
use super::bubble_slider::{by_key, snapped};
use super::machine::{Enamel, Phase, grip_of, gripped, housing, oval, paint, shade};
use crate::draw::{Pen, around, arc_points, drawing, turn};
use crate::motion::spring;
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, black, div, px};
use std::rc::Rc;

const SWEEP: f32 = 270.;
const SIZE: f32 = 176.;

/// From `a` to `b` the short way round, in degrees.
pub(super) fn turned(a: f32, b: f32) -> f32 {
    (b - a + 540.).rem_euclid(360.) - 180.
}
/// A cast handwheel on a flange. It holds back before each notch and drops into the next, and stops at both ends. Turn
/// it with the pointer or with the keys. You keep the value.
#[derive(IntoElement)]
pub struct RatchetDial {
    id: ElementId,
    label: SharedString,
    value: f32,
    min: f32,
    max: f32,
    step: f32,
    unit: Option<SharedString>,
    tone: Enamel,
    disabled: bool,
    on_change: Option<Give<f32>>,
}
impl RatchetDial {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            value: 0.,
            min: 0.,
            max: 10.,
            step: 1.,
            unit: None,
            tone: Enamel::Red,
            disabled: false,
            on_change: None,
        }
    }
    pub fn value(mut self, value: f32) -> Self {
        self.value = value;
        self
    }
    pub fn ends(mut self, min: f32, max: f32) -> Self {
        (self.min, self.max) = (min, max);
        self
    }
    pub fn step(mut self, step: f32) -> Self {
        self.step = step;
        self
    }
    pub fn unit(mut self, unit: impl Into<SharedString>) -> Self {
        self.unit = Some(unit.into());
        self
    }
    pub fn tone(mut self, tone: Enamel) -> Self {
        self.tone = tone;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&f32, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
/// The outline of the wheel: round, with five notches for the fingers.
fn rim(centre: (f32, f32), r: f32, deep: f32) -> Vec<(f32, f32)> {
    let mut all = vec![];
    for i in 0..5 {
        // Angles here start at the right, as on the web.
        let from = i as f32 * 72. + 90.;
        all.extend(arc_points(centre, r, from, from + 0.36 * 72.));
        for (at, d) in [(0.44, deep * 0.35), (0.47, deep * 0.75), (0.5, deep), (0.53, deep * 0.75), (0.56, deep * 0.35)] {
            all.push(around(centre, r - d, from + at * 72.));
        }
        all.extend(arc_points(centre, r, from + 0.64 * 72., from + 72.));
    }
    all
}
/// One of the five windows between the rim, the hub and the spokes.
fn window_of(centre: (f32, f32), from: f32) -> Vec<(f32, f32)> {
    let half = |r: f32| (5. / r).asin().to_degrees();
    let (inner, outer) = (35., 47.);
    let mut all = arc_points(centre, outer, from + half(outer), from + 72. - half(outer));
    all.extend(arc_points(centre, inner, from + 72. - half(inner), from + half(inner)));
    all
}
impl RenderOnce for RatchetDial {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let k = SIZE / 200.;
        let t = Theme::of(cx);
        let c = &t.colours;
        let h = housing(&t);
        let p = paint(self.tone, &t);
        let (min, max, step, live) = (self.min, self.max, self.step, !self.disabled);
        let value = self.value.clamp(min, max);
        let notches = (((max - min) / step.max(f32::EPSILON)).round() as usize).max(1);
        let one = SWEEP / notches as f32;
        let angle = move |v: f32| (v - min) / (max - min).max(f32::EPSILON) * SWEEP - SWEEP / 2.;
        let grip = grip_of(&self.id, window, cx);
        // Under the hand it holds back: a third of the way past the notch it is in.
        let to = {
            let g = grip.read(cx);
            if g.held && g.moved { angle(value) + (g.value - angle(value)) * 0.34 } else { angle(value) }
        };
        let at = spring((self.id.clone(), "wheel"), to, 900., 0.05, window, cx);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let (card, ink, mid) = (c.card, c.foreground, c.muted_foreground);
        let picture = drawing(move |pen: &mut Pen| {
            let o = (100. * k, 100. * k);
            let low = |dy: f32| (o.0, o.1 + dy * k);
            pen.fill(&oval(low(5.), 92. * k, 92. * k), black().opacity(0.16));
            pen.disc(low(2.), 92. * k, h.body_dim);
            pen.disc(low(-1.), 91. * k, h.body);
            pen.disc(o, 56. * k, h.tray);
            shade(pen, o, 56. * k, 0.93, black().opacity(0.16));
            for i in 0..=notches {
                let deg = -SWEEP / 2. + i as f32 * one;
                let long = notches <= 12 || i % 5 == 0;
                let points = [around(low(-1.), if long { 68.5 } else { 71. } * k, deg), around(low(-1.), 77. * k, deg)];
                let lit = min + i as f32 * step <= value + 1e-4;
                pen.line(&points, if long { 4.4 } else { 3. } * k, if lit { ink } else { h.body_dim });
            }
            pen.fill(&oval(low(13.), 60. * k, 58. * k), black().opacity(0.2));
            let wheel = |pen: &mut Pen, dy: f32, colour: gpui::Hsla, windows: bool| {
                let centre = low(dy);
                let spin = |points: Vec<(f32, f32)>| -> Vec<(f32, f32)> {
                    points.into_iter().map(|p| turn(p, centre, at)).collect()
                };
                pen.fill(&spin(rim(centre, 63. * k, 4.5 * k)), colour);
                if windows {
                    for i in 0..5 {
                        let mut points = window_of((0., 0.), i as f32 * 72.);
                        points = points.into_iter().map(|(x, y)| (centre.0 + x * k, centre.1 + y * k)).collect();
                        pen.fill(&spin(points), h.tray);
                    }
                }
            };
            wheel(pen, 7., p.wall, false);
            wheel(pen, -3., p.cap, true);
            let top = low(-3.);
            pen.arc(top, 47.5 * k, 0., 360., 3. * k, p.dim);
            pen.arc(top, 62.4 * k, -40. + at, 40. + at, 1.2 * k, p.rim);
            // The mark that points at the scale.
            let mark: Vec<_> = [(-3.2, -60.5), (3.2, -60.5), (3.2, -49.5), (2.3, -47.2), (0., -46.3), (-2.3, -47.2), (-3.2, -49.5)]
                .iter()
                .map(|&(x, y)| turn((top.0 + x * k, top.1 + y * k), top, at))
                .collect();
            pen.fill(&mark, p.on);
            pen.disc(low(-1.), 34. * k, p.foot);
            pen.disc(top, 33. * k, card);
        });
        let words = figures(
            div()
                .absolute()
                .inset_0()
                .top(px(-SIZE * 0.04))
                .flex()
                .flex_col()
                .items_center()
                .justify_center()
                .text_color(c.card_foreground),
        )
        .child(div().text_size(px(25.)).line_height(px(26.)).font_weight(FontWeight::EXTRA_BOLD).child(value.to_string()))
        .children(self.unit.clone().map(|unit| {
            div().text_size(px(11.)).line_height(px(13.)).font_weight(FontWeight::BOLD).text_color(mid).child(unit)
        }));
        let change = {
            let then = self.on_change.clone();
            Rc::new(move |to: f32, window: &mut Window, cx: &mut App| {
                if to != value
                    && let Some(then) = &then
                {
                    then(&to, window, cx)
                }
            })
        };
        let keys = change.clone();
        let said: SharedString = match &self.unit {
            Some(unit) => format!("{value} {unit}").into(),
            None => value.to_string().into(),
        };
        let dial = div()
            .id(self.id.clone())
            .role(Role::Slider)
            .aria_label(self.label.clone())
            .aria_value(said)
            .aria_numeric_value(value as f64)
            .aria_min_numeric_value(min as f64)
            .aria_max_numeric_value(max as f64)
            .relative()
            .flex_none()
            .size(px(SIZE))
            .rounded_full()
            .child(picture.absolute().inset_0().size_full())
            .child(words)
            .when(ringed, |d| d.child(ring(&t, px(SIZE / 2.), px(2.))))
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .when(live, |d| {
                d.cursor_pointer().track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                    if let Some(to) = by_key(e.keystroke.key.as_str(), value, min, max, step, step * 3.) {
                        cx.stop_propagation();
                        keys(to, window, cx)
                    }
                })
            });
        if !live {
            return dial.into_any_element();
        }
        let held = grip.clone();
        gripped(dial, &self.id, &grip, move |pull, window, cx| {
            let finger = pull.y.atan2(pull.x).to_degrees();
            match pull.phase {
                Phase::Down => held.update(cx, |g, _| (g.last, g.value) = (finger, angle(value))),
                Phase::Move => {
                    let end = SWEEP / 2. + one * 0.6;
                    let sum = held.update(cx, |g, _| {
                        g.value = (g.value + turned(g.last, finger)).clamp(-end, end);
                        g.last = finger;
                        g.value
                    });
                    change(snapped(min + (sum + SWEEP / 2.) / SWEEP * (max - min), min, max, step), window, cx)
                }
                Phase::Up => {}
            }
        })
        .into_any_element()
    }
}
#[cfg(test)]
mod tests {
    use super::turned;
    #[test]
    fn the_short_way_round() {
        assert_eq!(turned(170., -170.), 20.);
        assert_eq!(turned(-170., 170.), -20.);
    }
}
