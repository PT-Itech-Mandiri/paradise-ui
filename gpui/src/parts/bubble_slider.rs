use super::base::{Give, figures};
use super::machine::{Enamel, Phase, grip_of, gripped, housing, moulded, paint, slot, speed_of};
use crate::colour::shadow;
use crate::draw::{drawing, rounded, turn};
use crate::motion::spring;
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, Bounds, ElementId, FontWeight, Pixels, Role, SharedString, Window, black, div, px};
use gpui_base::{ElementExt as _, transition};
use std::rc::Rc;

/// A slider with a loose cap: it leans against its way as a real one does on its pin, and the number hangs over it in a
/// sign that swings behind. Arrows go one step, Page Up and Down ten, Home and End to the ends. You keep the value.
#[derive(IntoElement)]
pub struct BubbleSlider {
    id: ElementId,
    label: SharedString,
    value: f32,
    min: f32,
    max: f32,
    step: f32,
    tone: Enamel,
    disabled: bool,
    words: Option<Rc<dyn Fn(f32) -> SharedString>>,
    on_change: Option<Give<f32>>,
}
impl BubbleSlider {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            value: 0.,
            min: 0.,
            max: 100.,
            step: 1.,
            tone: Enamel::Red,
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
    pub fn tone(mut self, tone: Enamel) -> Self {
        self.tone = tone;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    /// How the number is written.
    pub fn words(mut self, words: impl Fn(f32) -> SharedString + 'static) -> Self {
        self.words = Some(Rc::new(words));
        self
    }
    pub fn on_change(mut self, then: impl Fn(&f32, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
/// The nearest step, between the two ends.
pub(super) fn snapped(value: f32, min: f32, max: f32, step: f32) -> f32 {
    let to = if step > 0. { min + ((value - min) / step).round() * step } else { value };
    ((to * 1e4).round() / 1e4).clamp(min, max.max(min))
}
/// The value a key leads to, or `None` for other keys.
pub(super) fn by_key(key: &str, value: f32, min: f32, max: f32, step: f32, page: f32) -> Option<f32> {
    let to = match key {
        "up" | "right" => value + step,
        "down" | "left" => value - step,
        "pageup" => value + page,
        "pagedown" => value - page,
        "home" => min,
        "end" => max,
        _ => return None,
    };
    Some(snapped(to, min, max, step))
}
impl RenderOnce for BubbleSlider {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, live) = (&t.colours, !self.disabled);
        let h = housing(&t);
        let (min, max, step) = (self.min, self.max, self.step);
        let value = self.value.clamp(min, max);
        let share = if max > min { (value - min) / (max - min) } else { 0. };
        let words = self.words.unwrap_or_else(|| Rc::new(|v| v.to_string().into()));
        let width = window.use_keyed_state((self.id.clone(), "width"), cx, |_, _| px(384.));
        let wide = f32::from(*width.read(cx));
        let grip = grip_of(&self.id, window, cx);
        let held = grip.read(cx).held && live;
        let at = spring((self.id.clone(), "place"), share, 420., 0.001, window, cx);
        let speed = speed_of((self.id.clone(), "lean").into(), at, window, cx);
        let down = spring((self.id.clone(), "down"), if held { 1. } else { 0. }, 900., 0.005, window, cx);
        let calm = cx.reduce_motion();
        let lean = if calm { 0. } else { spring((self.id.clone(), "tilt"), (speed * 2.6).clamp(-7., 7.), 420., 0.05, window, cx) };
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let open = transition((self.id.clone(), "open"), if held || ringed { 1_f32 } else { 0. }, t.fast(), window, cx);
        let knob_left = at * (wide - 40.);
        let sway = lean * 1.6;
        let cream = paint(Enamel::Cream, &t);
        let tone = paint(self.tone, &t);
        let corner = f32::from(moulded(&t, 1.1, 4., 13.));
        let knob = drawing(move |pen| {
            // It turns about a point near its foot, and goes down under the finger.
            let about = (20. + 12., 9.5 + 34.);
            let shift = |points: Vec<(f32, f32)>, by: f32| -> Vec<(f32, f32)> {
                points.into_iter().map(|p| {
                    let (x, y) = turn(p, about, lean);
                    (x, y + by)
                }).collect()
            };
            let dip = down * 4.;
            let soft = black().opacity(0.14);
            pen.fill(&shift(rounded(16., 21.5, 32., 36., 12.), 4.), soft);
            pen.fill(&shift(rounded(12., 9.5, 40., 38., corner), 6.), cream.wall);
            pen.fill(&shift(rounded(12., 9.5, 40., 38., corner), dip), cream.cap);
            pen.line(&shift(vec![(12. + corner, 10.), (52. - corner, 10.)], dip), 1., cream.rim);
            for x in [23., 30.5, 38.] {
                pen.fill(&shift(rounded(x, 20.5, 3., 16., 1.5), dip), cream.wall);
            }
        });
        let sign = figures(
            div()
                .rounded(moulded(&t, 1., 3., 8.))
                .bg(c.foreground)
                .text_color(c.background)
                .px(px(10.))
                .py(px(4.))
                .text_size(px(14.))
                .line_height(px(20.))
                .font_weight(FontWeight::EXTRA_BOLD)
                .whitespace_nowrap()
                .child(words(value)),
        );
        let ink = c.foreground;
        let bubble = div()
            .absolute()
            .top(px(-34. + (1. - open) * 10.))
            .left(px(knob_left - 40. - sway))
            .w(px(120.))
            .flex()
            .flex_col()
            .items_center()
            .opacity(open)
            .child(sign)
            .child(
                drawing(move |pen| pen.fill(&[(0., 0.), (12., 0.), (6., 6.)], ink)).w(px(12.)).h(px(6.)),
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
        let measure = width.clone();
        let rail = slot(&h)
            .absolute()
            .left_0()
            .right_0()
            .top(px(20.))
            .h(px(16.))
            .rounded_full()
            .child(
                div()
                    .absolute()
                    .left(px(3.))
                    .top(px(3.))
                    .h(px(10.))
                    .w(px((knob_left + 20. - 3.).clamp(0., (wide - 6.).max(0.))))
                    .rounded_full()
                    .bg(tone.cap)
                    .shadow(vec![shadow(0., -2., 0., 0., tone.wall, true)]),
            );
        let one = div()
            .id(self.id.clone())
            .role(Role::Slider)
            .aria_label(self.label.clone())
            .aria_numeric_value(value as f64)
            .aria_min_numeric_value(min as f64)
            .aria_max_numeric_value(max as f64)
            .relative()
            .w_full()
            .h(px(56.))
            .on_prepaint(move |b: Bounds<Pixels>, window, cx| {
                let moved = measure.update(cx, |w, _| std::mem::replace(w, b.size.width) != b.size.width);
                if moved {
                    window.request_animation_frame();
                }
            })
            .child(rail)
            .child(knob.absolute().left(px(knob_left - 12.)).top(px(-2.5)).w(px(64.)).h(px(72.)))
            .when(open > 0.01, |d| d.child(bubble))
            .when(ringed, |d| d.child(ring(&t, px(16.), px(0.))))
            .when(!live, |d| d.opacity(0.5).cursor_not_allowed())
            .when(live, |d| {
                d.cursor_pointer().track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                    if let Some(to) = by_key(e.keystroke.key.as_str(), value, min, max, step, step * 10.) {
                        cx.stop_propagation();
                        keys(to, window, cx)
                    }
                })
            });
        if !live {
            return one.into_any_element();
        }
        let id = self.id.clone();
        gripped(one, &id, &grip, move |pull, window, cx| {
            if pull.phase != Phase::Up {
                let part = ((pull.x + pull.wide / 2. - 20.) / (pull.wide - 40.).max(1.)).clamp(0., 1.);
                change(snapped(min + part * (max - min), min, max, step), window, cx)
            }
        })
        .into_any_element()
    }
}
