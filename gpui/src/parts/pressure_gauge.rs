use super::base::{Give, figures};
use super::bubble_slider::{by_key, snapped};
use super::machine::{Phase, grip_of, gripped, housing, oval, shade, slot, spot};
use crate::colour::hex;
use crate::draw::{Pen, around, drawing, turn};
use crate::motion::spring;
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, black, div, px};
use std::rc::Rc;

const START: f32 = -135.;
const SWEEP: f32 = 270.;
const SIZE: f32 = 192.;

/// A round gauge with a needle on a spring. Press or drag it, or use the keys. With [`PressureGauge::shows`] it only
/// shows. You keep the value.
#[derive(IntoElement)]
pub struct PressureGauge {
    id: ElementId,
    label: SharedString,
    value: f32,
    min: f32,
    max: f32,
    step: f32,
    unit: SharedString,
    shows: bool,
    disabled: bool,
    on_change: Option<Give<f32>>,
}
impl PressureGauge {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            value: 0.,
            min: 0.,
            max: 12.,
            step: 0.5,
            unit: "bar".into(),
            shows: false,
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
        self.unit = unit.into();
        self
    }
    /// A meter: it takes no hand and no keys.
    pub fn shows(mut self) -> Self {
        self.shows = true;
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
/// What the face says about how high it is.
fn status(share: f32) -> &'static str {
    if share >= 0.85 { "High" } else if share >= 0.6 { "Watch" } else { "Safe" }
}
impl RenderOnce for PressureGauge {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let k = SIZE / 200.;
        let t = Theme::of(cx);
        let c = &t.colours;
        let h = housing(&t);
        let (min, max, step) = (self.min, self.max, self.step);
        let value = self.value.clamp(min, max);
        let share = if max > min { (value - min) / (max - min) } else { 0. };
        let live = !self.disabled && !self.shows;
        let angle = spring((self.id.clone(), "needle"), START + share * SWEEP, 420., 0.05, window, cx);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let (card, ink, mid) = (c.card, c.card_foreground, c.foreground);
        let (good, bad) = (c.success, c.destructive);
        let picture = drawing(move |pen: &mut Pen| {
            let p = |x: f32, y: f32| ((x + 100.) * k, (y + 100.) * k);
            let o = p(0., 0.);
            let on = |r: f32, deg: f32| around(o, r * k, deg);
            pen.fill(&oval(p(0., 6.), 92. * k, 92. * k), black().opacity(0.16));
            pen.disc(p(0., 2.), 93. * k, h.body_dim);
            pen.disc(p(0., -1.), 92. * k, h.body);
            for deg in [45., 135., 225., 315.] {
                let centre = on(84., deg);
                pen.disc(centre, 4.4 * k, h.body_dim);
                pen.disc(centre, 3.3 * k, h.tray);
                pen.line(&[(centre.0 - 2. * k, centre.1 + 2. * k), (centre.0 + 2. * k, centre.1 - 2. * k)], 1.3 * k, h.line);
            }
            pen.disc(o, 75.5 * k, h.body_dim);
            pen.disc(o, 74. * k, card);
            shade(pen, o, 74. * k, 0.93, mid.opacity(0.13));
            for (from, to, colour) in [(0., 0.59, good), (0.6, 0.84, hex(0xE0AB00)), (0.85, 1., bad)] {
                pen.arc(o, 65. * k, START + SWEEP * from, START + SWEEP * to, 4. * k, colour);
            }
            for i in 0..25 {
                let deg = START + i as f32 / 24. * SWEEP;
                let major = i % 4 == 0;
                pen.line(&[on(if major { 53. } else { 57. }, deg), on(62., deg)], if major { 2. } else { 1. } * k, ink);
            }
            let needle = |points: &[(f32, f32)], by: (f32, f32)| -> Vec<(f32, f32)> {
                points
                    .iter()
                    .map(|&(x, y)| {
                        let (x, y) = turn(p(x, y), o, angle);
                        (x + by.0 * k, y + by.1 * k)
                    })
                    .collect()
            };
            pen.fill(&needle(&[(-2.4, 17.), (-0.9, -58.), (0.9, -58.), (2.4, 17.)], (1.5, 3.)), black().opacity(0.16));
            pen.fill(&needle(&[(-2.6, 17.), (-0.9, -58.), (0.9, -58.), (2.6, 17.)], (0., 0.)), bad);
            pen.fill(&needle(&[(-4., 9.), (4., 9.), (4., 20.), (-4., 20.)], (0., 0.)), bad);
            pen.disc(p(0., 1.5), 8. * k, black().opacity(0.25));
            pen.disc(o, 7.5 * k, mid);
            pen.disc(o, 2. * k, card);
        });
        let numbers = (0..7).map(|i| {
            let deg = START + i as f32 / 6. * SWEEP;
            let (x, y) = around((SIZE / 2., SIZE / 2.), 43. * k, deg);
            let n = min + (max - min) * i as f32 / 6.;
            figures(spot(x, y, 30.).text_size(px(10.)).font_weight(FontWeight::BOLD).text_color(ink))
                .child(((n * 10.).round() / 10.).to_string())
        });
        let digits = if step < 1. { 1 } else { 0 };
        let readout = figures(
            slot(&h)
                .rounded(px(4.))
                .px(px(8.))
                .py(px(4.))
                .text_size(px(12.))
                .line_height(px(12.))
                .font_weight(FontWeight::EXTRA_BOLD)
                .text_color(h.on_slot)
                .child(format!("{value:.digits$} {}", self.unit)),
        );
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
        let one = div()
            .id(self.id.clone())
            .role(if self.shows { Role::Meter } else { Role::Slider })
            .aria_label(format!("{}, {value} {}, {}", self.label, self.unit, status(share)))
            .aria_numeric_value(value as f64)
            .aria_min_numeric_value(min as f64)
            .aria_max_numeric_value(max as f64)
            .relative()
            .flex_none()
            .size(px(SIZE))
            .rounded_full()
            .child(picture.absolute().inset_0().size_full())
            .children(numbers)
            .child(div().absolute().left_0().right_0().bottom(px(SIZE * 0.16)).flex().justify_center().child(readout))
            .when(ringed, |d| d.child(ring(&t, px(SIZE / 2.), px(2.))))
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .when(live, |d| {
                d.cursor_pointer().track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                    if let Some(to) = by_key(e.keystroke.key.as_str(), value, min, max, step, step * 4.) {
                        cx.stop_propagation();
                        keys(to, window, cx)
                    }
                })
            });
        if !live {
            return one.into_any_element();
        }
        let grip = grip_of(&self.id, window, cx);
        let id = self.id.clone();
        gripped(one, &id, &grip, move |pull, window, cx| {
            if pull.phase != Phase::Up {
                let deg = pull.x.atan2(-pull.y).to_degrees();
                let part = (deg.clamp(START, START + SWEEP) - START) / SWEEP;
                change(snapped(min + part * (max - min), min, max, step), window, cx)
            }
        })
        .into_any_element()
    }
}
#[cfg(test)]
mod tests {
    use super::status;
    #[test]
    fn the_bands_have_names() {
        assert_eq!([status(0.2), status(0.6), status(0.9)], ["Safe", "Watch", "High"]);
    }
}
