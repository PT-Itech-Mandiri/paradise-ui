use super::base::{Give, figures};
use super::bubble_slider::{by_key, snapped};
use super::machine::{Enamel, Phase, grip_of, gripped, housing, oval, paint, shade, spot};
use super::ratchet_dial::turned;
use crate::draw::{Pen, around, arc_points, drawing, turn};
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, black, div, px};
use std::rc::Rc;
use std::time::Duration;

const SWEEP: f32 = 280.;
const SIZE: f32 = 176.;

/// A knob for a value on a scale. It turns with the pointer round it, keeps going a little when it is spun and gives way
/// softly at both ends. You keep the value.
#[derive(IntoElement)]
pub struct RotaryKnob {
    id: ElementId,
    label: SharedString,
    value: f32,
    min: f32,
    max: f32,
    step: f32,
    marks: usize,
    tone: Enamel,
    disabled: bool,
    words: Option<Rc<dyn Fn(f32) -> SharedString>>,
    on_change: Option<Give<f32>>,
}
impl RotaryKnob {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            value: 0.,
            min: 0.,
            max: 100.,
            step: 1.,
            marks: 5,
            tone: Enamel::Ink,
            disabled: false,
            words: None,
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
    /// How many numbers stand round it.
    pub fn marks(mut self, marks: usize) -> Self {
        self.marks = marks.max(2);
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
    pub fn words(mut self, words: impl Fn(f32) -> SharedString + 'static) -> Self {
        self.words = Some(Rc::new(words));
        self
    }
    pub fn on_change(mut self, then: impl Fn(&f32, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
/// The grip: flutes round the edge, as deep as a finger needs.
fn flutes(centre: (f32, f32), r: f32, deep: f32) -> Vec<(f32, f32)> {
    let step = 360. / 18.;
    let mut all = vec![];
    for i in 0..18 {
        let from = i as f32 * step;
        all.extend(arc_points(centre, r, from, from + step * 0.62));
        for (at, d) in [(0.72, 0.6), (0.81, 1.), (0.9, 0.6)] {
            all.push(around(centre, r - deep * d, from + step * at));
        }
    }
    all
}
impl RenderOnce for RotaryKnob {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let k = SIZE / 200.;
        let t = Theme::of(cx);
        let c = &t.colours;
        let h = housing(&t);
        let p = paint(self.tone, &t);
        let (min, max, step, live) = (self.min, self.max, self.step, !self.disabled);
        let value = self.value.clamp(min, max);
        let angle = move |v: f32| (v - min) / (max - min).max(f32::EPSILON) * SWEEP - SWEEP / 2.;
        let from = move |deg: f32| snapped((deg + SWEEP / 2.) / SWEEP * (max - min) + min, min, max, step);
        let words = self.words.unwrap_or_else(|| Rc::new(|v| v.to_string().into()));
        let grip = grip_of(&self.id, window, cx);
        let turning: ElementId = (self.id.clone(), "turn").into();
        let at = {
            let g = grip.read(cx);
            if g.held && g.moved {
                // Past the end it goes on, ever harder, by a few degrees.
                let end = SWEEP / 2.;
                let over = (g.value.abs() - end).max(0.);
                let shown = g.value.signum() * (g.value.abs().min(end) + 7. * (1. - (-over / 30.).exp()));
                hold(turning, shown, 0., window, cx);
                shown
            } else {
                spring(turning, angle(value), 500., 0.05, window, cx)
            }
        };
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let ticks = (self.marks - 1) * 5;
        let (ink, tray) = (c.foreground, h.tray);
        let picture = drawing(move |pen: &mut Pen| {
            let o = (100. * k, 100. * k);
            let low = |dy: f32| (o.0, o.1 + dy * k);
            for i in 0..=ticks {
                let deg = i as f32 / ticks as f32 * SWEEP - SWEEP / 2.;
                let big = i % 5 == 0;
                let v = min + (max - min) * i as f32 / ticks as f32;
                let colour = if v <= value + 1e-4 { ink } else { tray };
                pen.line(&[around(o, if big { 65. } else { 68. } * k, deg), around(o, 74. * k, deg)], if big { 3. } else { 2. } * k, colour);
            }
            pen.disc(low(2.), 59. * k, tray);
            pen.fill(&oval(low(13.), 52. * k, 51. * k), black().opacity(0.22));
            let spin = |centre: (f32, f32), points: Vec<(f32, f32)>| -> Vec<(f32, f32)> {
                points.into_iter().map(|p| turn(p, centre, at)).collect()
            };
            pen.fill(&spin(low(7.), flutes(low(7.), 53. * k, 4.6 * k)), p.foot);
            let top = low(-2.);
            pen.fill(&spin(top, flutes(top, 53. * k, 4.6 * k)), p.wall);
            pen.disc(top, 42. * k, p.cap);
            let mark: Vec<_> = crate::draw::rounded(top.0 - 2.4 * k, top.1 - 51. * k, 4.8 * k, 24. * k, 2.4 * k);
            pen.fill(&spin(top, mark), p.on);
            // The cap is a little hollow. Its shade comes from above and stays there.
            shade(pen, top, 42. * k, 0.92, black().opacity(0.16));
            pen.arc(top, 42. * k, 0., 360., 1.2 * k, p.foot.opacity(0.7));
        });
        let numbers = (0..self.marks).map(|i| {
            let share = i as f32 / (self.marks - 1) as f32;
            let (x, y) = around((SIZE / 2., SIZE / 2.), 87. * k, share * SWEEP - SWEEP / 2.);
            let v = min + (max - min) * share;
            figures(spot(x, y, 34.).text_size(px(10.5)).font_weight(FontWeight::BOLD).text_color(c.muted_foreground))
                .child(((v * 100.).round() / 100.).to_string())
        });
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
        let knob = div()
            .id(self.id.clone())
            .role(Role::Slider)
            .aria_label(self.label.clone())
            .aria_value(words(value))
            .aria_numeric_value(value as f64)
            .aria_min_numeric_value(min as f64)
            .aria_max_numeric_value(max as f64)
            .relative()
            .flex_none()
            .size(px(SIZE))
            .rounded_full()
            .child(picture.absolute().inset_0().size_full())
            .children(numbers)
            .when(ringed, |d| d.child(ring(&t, px(SIZE / 2.), px(0.))))
            .when(live, |d| {
                d.cursor_pointer().track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                    if let Some(to) = by_key(e.keystroke.key.as_str(), value, min, max, step, step * 5.) {
                        cx.stop_propagation();
                        keys(to, window, cx)
                    }
                })
            });
        let knob = if live {
            let held = grip.clone();
            gripped(knob, &self.id, &grip, move |pull, window, cx| {
                let finger = pull.y.atan2(pull.x).to_degrees();
                let now = cx.background_executor().now();
                match pull.phase {
                    Phase::Down => held.update(cx, |g, _| (g.last, g.value, g.at) = (finger, angle(value), Some(now))),
                    Phase::Move => {
                        let deg = held.update(cx, |g, _| {
                            let by = turned(g.last, finger);
                            let time = g.at.map_or(0.016, |at| now.saturating_duration_since(at).as_secs_f32()).max(0.008);
                            g.speed = g.speed * 0.6 + by / time * 0.4;
                            (g.last, g.at) = (finger, Some(now));
                            g.value += by;
                            g.value
                        });
                        change(from(deg), window, cx)
                    }
                    Phase::Up => {
                        let (moved, deg, speed, still) = {
                            let g = held.read(cx);
                            let still = g.at.is_some_and(|at| now.saturating_duration_since(at) > Duration::from_millis(100));
                            (g.moved, g.value, g.speed, still)
                        };
                        // Spun, it coasts on a little.
                        if moved && !still && speed.abs() > 220. {
                            change(from(deg + speed * 0.11), window, cx)
                        }
                    }
                }
            })
            .into_any_element()
        } else {
            knob.into_any_element()
        };
        div()
            .flex()
            .flex_col()
            .flex_none()
            .items_center()
            .w(px(SIZE))
            .gap(px(4.))
            .text_center()
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .child(knob)
            .child(figures(div().mt(px(-12.)).text_size(px(18.)).line_height(px(22.)).font_weight(FontWeight::EXTRA_BOLD)).child(words(value)))
            .child(div().text_size(px(14.)).font_weight(FontWeight::SEMIBOLD).text_color(c.foreground.opacity(0.75)).child(self.label))
    }
}
