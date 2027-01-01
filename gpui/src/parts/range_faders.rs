use super::base::{Give, figures};
use super::bubble_slider::{by_key, snapped};
use super::machine::{Enamel, Grip, Phase, grip_of, gripped, housing, moulded, paint, plate, slot, speed_of};
use crate::colour::shadow;
use crate::draw::{drawing, rounded, turn};
use crate::motion::spring;
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, Bounds, ElementId, Entity, FontWeight, Pixels, Role, SharedString, Window, black, div, px, relative};
use gpui_base::{ElementExt as _, transition};
use std::rc::Rc;

const CAP: f32 = 34.;
type Pair = (f32, f32);

/// From and to, as two faders in one slot. They cannot pass each other: one pushes the other along. With counts the bars
/// above show how much lies in each step. You keep the value.
#[derive(IntoElement)]
pub struct RangeFaders {
    id: ElementId,
    label: SharedString,
    value: Pair,
    min: f32,
    max: f32,
    step: f32,
    counts: Vec<f32>,
    names: (SharedString, SharedString),
    tone: Enamel,
    disabled: bool,
    words: Option<Rc<dyn Fn(f32) -> SharedString>>,
    on_change: Option<Give<Pair>>,
}
impl RangeFaders {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            value: (0., 100.),
            min: 0.,
            max: 100.,
            step: 1.,
            counts: vec![],
            names: ("From".into(), "To".into()),
            tone: Enamel::Navy,
            disabled: false,
            words: None,
            on_change: None,
        }
    }
    pub fn value(mut self, from: f32, to: f32) -> Self {
        self.value = (from, to);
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
    /// One number for each step, from least to most.
    pub fn counts(mut self, counts: impl IntoIterator<Item = f32>) -> Self {
        self.counts = counts.into_iter().collect();
        self
    }
    /// What the two are called when they are read aloud.
    pub fn names(mut self, from: impl Into<SharedString>, to: impl Into<SharedString>) -> Self {
        self.names = (from.into(), to.into());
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
    pub fn on_change(mut self, then: impl Fn(&Pair, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
/// Moves one of the two, which pushes the other one along.
fn pushed((from, to): Pair, which: usize, at: f32) -> Pair {
    if which == 0 { (at, to.max(at)) } else { (from.min(at), at) }
}
impl RenderOnce for RangeFaders {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let h = housing(&t);
        let (min, max, step, live) = (self.min, self.max, self.step, !self.disabled);
        let value = (self.value.0.clamp(min, max), self.value.1.clamp(min, max));
        let share = move |n: f32| if max > min { (n - min) / (max - min) } else { 0. };
        let words = self.words.unwrap_or_else(|| Rc::new(|v| v.to_string().into()));
        let grip = grip_of(&self.id, window, cx);
        let width = window.use_keyed_state((self.id.clone(), "width"), cx, |_, _| px(424.));
        let wide = f32::from(*width.read(cx));
        let held = {
            let g = grip.read(cx);
            g.held.then_some(g.index)
        };
        let places = [
            spring((self.id.clone(), "low"), share(value.0), 420., 0.001, window, cx),
            spring((self.id.clone(), "high"), share(value.1), 420., 0.001, window, cx),
        ];
        let cream_tone = paint(self.tone, &t);
        let change = {
            let then = self.on_change.clone();
            Rc::new(move |next: Pair, window: &mut Window, cx: &mut App| {
                if next != value
                    && let Some(then) = &then
                {
                    then(&next, window, cx)
                }
            })
        };
        let mut control = div()
            .id((self.id.clone(), "control"))
            .relative()
            .w_full()
            .h(px(56.))
            .child(slot(&h).absolute().left_0().right_0().top(px(22.)).h(px(12.)).rounded_full())
            .child(
                div()
                    .absolute()
                    .left(px(CAP / 2.))
                    .right(px(CAP / 2.))
                    .top(px(25.5))
                    .h(px(5.))
                    .child(
                        div()
                            .absolute()
                            .top_0()
                            .bottom_0()
                            .left(relative(places[0]))
                            .w(relative((places[1] - places[0]).max(0.)))
                            .bg(cream_tone.cap),
                    ),
            );
        for (i, &at) in places.iter().enumerate() {
            let name = if i == 0 { &self.names.0 } else { &self.names.1 };
            let one = if i == 0 { value.0 } else { value.1 };
            let id: ElementId = (self.id.clone(), format!("cap-{i}")).into();
            let speed = speed_of(id.clone(), at, window, cx);
            let lean = if cx.reduce_motion() {
                0.
            } else {
                spring((id.clone(), "tilt"), (speed * 2.2).clamp(-6., 6.), 420., 0.05, window, cx)
            };
            let down = transition((id.clone(), "down"), if held == Some(i) { 1_f32 } else { 0. }, t.press(), window, cx);
            let (focus, ringed) = focus_of(&id, window, cx);
            let left = at * (wide - CAP);
            let (p, corner) = (cream_tone, f32::from(moulded(&t, 0.9, 3., 9.)));
            let cap = drawing(move |pen| {
                let about = (8. + CAP / 2., 2. + 46. * 0.85);
                let shape = |x: f32, y: f32, w: f32, h: f32, r: f32, by: f32| -> Vec<(f32, f32)> {
                    rounded(x, y, w, h, r)
                        .into_iter()
                        .map(|p| {
                            let (x, y) = turn(p, about, lean);
                            (x, y + by)
                        })
                        .collect()
                };
                let dip = down * 3.;
                pen.fill(&shape(8., 2., CAP, 46., corner, 5.), p.wall);
                pen.fill(&shape(8., 2., CAP, 46., corner, dip), p.cap);
                pen.fill(&shape(8. + CAP / 2. - 1., 9., 2., 32., 1., dip), p.on.opacity(0.85));
                for x in [14., 8. + CAP - 9.] {
                    pen.fill(&shape(x, 14., 3., 22., 1.5, dip), p.wall);
                }
            });
            let keys = change.clone();
            control = control.child(cap.absolute().left(px(left - 8.)).top(px(1.)).w(px(CAP + 16.)).h(px(56.))).child(
                div()
                    .id(id)
                    .role(Role::Slider)
                    .aria_label(format!("{}, {}", self.label, name.to_lowercase()))
                    .aria_value(words(one))
                    .aria_numeric_value(one as f64)
                    .aria_min_numeric_value(min as f64)
                    .aria_max_numeric_value(max as f64)
                    .absolute()
                    .left(px(left))
                    .top(px(3.))
                    .w(px(CAP))
                    .h(px(46.))
                    .rounded(px(corner))
                    .when(ringed, |d| d.child(ring(&t, px(corner), px(3.))))
                    .when(live, |d| {
                        d.track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                            if let Some(to) = by_key(e.keystroke.key.as_str(), one, min, max, step, step * 10.) {
                                cx.stop_propagation();
                                keys(pushed(value, i, to), window, cx)
                            }
                        })
                    }),
            );
        }
        let control = if live {
            let (held, id): (Entity<Grip>, ElementId) = (grip.clone(), self.id.clone());
            gripped(control.cursor_pointer(), &id, &grip, move |pull, window, cx| {
                if pull.phase == Phase::Up {
                    return;
                }
                let part = ((pull.x + pull.wide / 2. - CAP / 2.) / (pull.wide - CAP).max(1.)).clamp(0., 1.);
                let to = snapped(min + part * (max - min), min, max, step);
                if pull.phase == Phase::Down {
                    // The nearer one goes; of two in one place the one that can.
                    let near = (to - value.0).abs() > (to - value.1).abs() || (value.0 == value.1 && to > value.0);
                    held.update(cx, |g, _| g.index = near as usize);
                }
                let which = held.read(cx).index;
                change(pushed(value, which, to), window, cx)
            })
            .into_any_element()
        } else {
            control.into_any_element()
        };
        let measure = width.clone();
        let most = self.counts.iter().copied().fold(1., f32::max);
        let bars = (!self.counts.is_empty()).then(|| {
            div().flex().items_end().gap(px(1.)).h(px(48.)).px(px(CAP / 2. - 4.)).children(self.counts.iter().enumerate().map(
                |(i, n)| {
                    let v = min + i as f32 * step;
                    let inside = v >= value.0 && v <= value.1;
                    div()
                        .flex_1()
                        .h(relative((n / most).max(0.04)))
                        .rounded_t(px(2.))
                        .bg(c.foreground)
                        .opacity(if inside { 0.8 } else { 0.2 })
                },
            ))
        });
        let steps = ((max - min) / step.max(f32::EPSILON)).round() as usize;
        let ticks = (steps <= 24).then(|| {
            div()
                .flex()
                .justify_between()
                .px(px(CAP / 2. - 1.))
                .children((0..=steps).map(|_| div().w(px(2.)).h(px(6.)).rounded_full().bg(h.line)))
        });
        div()
            .w_full()
            .max_w(px(448.))
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .child(
                div()
                    .flex()
                    .justify_between()
                    .items_baseline()
                    .gap(px(16.))
                    .text_size(px(14.))
                    .child(div().font_weight(FontWeight::BOLD).child(self.label.clone()))
                    .child(
                        figures(div().font_weight(FontWeight::EXTRA_BOLD))
                            .child(format!("{} to {}", words(value.0), words(value.1))),
                    ),
            )
            .child(
                plate(&h, &t)
                    .mt(px(8.))
                    .rounded(moulded(&t, 1.2, 4., 14.))
                    .px(px(12.))
                    .pt(px(12.))
                    .pb(px(10.))
                    .shadow(vec![
                        shadow(0., -2., 0., 0., h.body_dim, true),
                        shadow(0., 4., 10., 0., black().opacity(0.12), false),
                    ])
                    .child(
                        div()
                            .on_prepaint(move |b: Bounds<Pixels>, window, cx| {
                                let moved = measure.update(cx, |w, _| std::mem::replace(w, b.size.width) != b.size.width);
                                if moved {
                                    window.request_animation_frame();
                                }
                            })
                            .children(bars)
                            .child(control)
                            .children(ticks),
                    ),
            )
    }
}
#[cfg(test)]
mod tests {
    use super::pushed;
    #[test]
    fn one_pushes_the_other() {
        assert_eq!(pushed((2., 5.), 0, 7.), (7., 7.));
        assert_eq!(pushed((2., 5.), 1, 1.), (1., 1.));
        assert_eq!(pushed((2., 5.), 1, 9.), (2., 9.));
    }
}
