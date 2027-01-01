use super::base::{Give, figures};
use crate::colour::CLEAR;
use crate::skin::{Skin as _, focus_of, inside, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, Bounds, ElementId, Empty, FontWeight, MouseButton, Pixels, Point, Role, SharedString, Window, div, px, relative};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// A value picked along a track, or two for a range. Arrows go one step, Page Up and Down ten, Home and End to the ends. You
/// keep the value.
#[derive(IntoElement)]
pub struct Slider {
    id: ElementId,
    label: SharedString,
    values: Vec<f32>,
    min: f32,
    max: f32,
    step: f32,
    silent: bool,
    disabled: bool,
    words: Option<Rc<dyn Fn(f32) -> SharedString>>,
    on_change: Option<Give<Vec<f32>>>,
}
/// What is dragged, so two sliders do not move each other.
#[derive(Clone)]
struct Held(ElementId);
#[derive(Default)]
struct Track {
    at: Bounds<Pixels>,
    thumb: usize,
}
/// The nearest step to `value`, between the two ends.
fn snap(value: f32, min: f32, max: f32, step: f32) -> f32 {
    let to = if step > 0. { min + ((value - min) / step).round() * step } else { value };
    ((to * 1e4).round() / 1e4).clamp(min, max.max(min))
}
/// Moves one thumb, which may not pass the other.
fn moved(values: &[f32], thumb: usize, to: f32) -> Vec<f32> {
    let mut all = values.to_vec();
    let low = if thumb > 0 { all[thumb - 1] } else { f32::MIN };
    let high = all.get(thumb + 1).copied().unwrap_or(f32::MAX);
    all[thumb] = to.clamp(low, high);
    all
}
impl Slider {
    /// `label` says what is set here, and stands over the track.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            values: vec![0.],
            min: 0.,
            max: 100.,
            step: 1.,
            silent: false,
            disabled: false,
            words: None,
            on_change: None,
        }
    }
    pub fn value(mut self, value: f32) -> Self {
        self.values = vec![value];
        self
    }
    /// Two thumbs, from and to.
    pub fn range(mut self, from: f32, to: f32) -> Self {
        self.values = vec![from, to];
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
    /// Without the words and the number over the track. They are still read aloud.
    pub fn hide_label(mut self) -> Self {
        self.silent = true;
        self
    }
    /// How a number is written, such as `|v| format!("{v} tons").into()`.
    pub fn words(mut self, words: impl Fn(f32) -> SharedString + 'static) -> Self {
        self.words = Some(Rc::new(words));
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    /// Gets one number, or two for a range.
    pub fn on_change(mut self, then: impl Fn(&Vec<f32>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Slider {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let track = window.use_keyed_state((self.id.clone(), "track"), cx, |_, _| Track::default());
        let (min, max, step) = (self.min, self.max, self.step);
        let values: Vec<f32> = self.values.iter().map(|v| v.clamp(min, max)).collect();
        let share = |v: f32| if max > min { (v - min) / (max - min) } else { 0. };
        let words = self.words.unwrap_or_else(|| Rc::new(|v| v.to_string().into()));
        let (wide, high) = (px(20.), (m.h_sm * 0.6).max(px(18.)));
        let live = !self.disabled;
        // Where the pointer is, as a value. The thumb stays inside the track, so its middle travels less than all of it.
        let at = {
            let (track, values) = (track.clone(), values.clone());
            let then = self.on_change.clone();
            Rc::new(move |p: Point<Pixels>, pick: bool, window: &mut Window, cx: &mut App| {
                let b = track.read(cx).at;
                let room = b.size.width - wide;
                if room <= px(0.) {
                    return;
                }
                let part = (f32::from(p.x - b.left() - wide / 2.) / f32::from(room)).clamp(0., 1.);
                let to = snap(min + part * (max - min), min, max, step);
                if pick {
                    // The nearer thumb goes; of two in one place the one that can.
                    let near = (0..values.len())
                        .min_by(|a, b| (values[*a] - to).abs().total_cmp(&(values[*b] - to).abs()))
                        .unwrap_or(0);
                    let near = if values.len() == 2 && values[0] == values[1] && to > values[0] { 1 } else { near };
                    track.update(cx, |t, _| t.thumb = near);
                }
                let thumb = track.read(cx).thumb.min(values.len() - 1);
                let next = moved(&values, thumb, to);
                if next != values
                    && let Some(then) = &then
                {
                    then(&next, window, cx)
                }
            })
        };
        let count = values.len();
        let thumbs: Vec<_> = values
            .iter()
            .enumerate()
            .map(|(i, &value)| {
                let id: ElementId = (self.id.clone(), if i == 0 { "least" } else { "most" }).into();
                let (focus, ringed) = focus_of(&id, window, cx);
                let (then, values) = (self.on_change.clone(), values.clone());
                let name: SharedString = match (count, i) {
                    (1, _) => self.label.clone(),
                    (_, 0) => format!("{}, least", self.label).into(),
                    _ => format!("{}, most", self.label).into(),
                };
                let spot = div()
                    .absolute()
                    .top_0()
                    .bottom_0()
                    .left(relative(share(value)))
                    .ml(-wide * share(value))
                    .w(wide)
                    .flex()
                    .items_center();
                let knob = div()
                    .id(id)
                    .role(Role::Slider)
                    .aria_label(name)
                    .aria_numeric_value(value as f64)
                    .aria_min_numeric_value(min as f64)
                    .aria_max_numeric_value(max as f64)
                    .relative()
                    .w(wide)
                    .h(high)
                    .rounded(s.r_bar.min(px(6.)))
                    .line(px(1.), c.input)
                    .bg(s.knob)
                    .shadow(s.sh_knob.clone())
                    .when(ringed, |d| d.child(ring(&t, s.r_bar.min(px(6.)), px(2.))))
                    .when(live, |d| {
                        d.track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                            let by = match e.keystroke.key.as_str() {
                                "left" | "down" => values[i] - step,
                                "right" | "up" => values[i] + step,
                                "pagedown" => values[i] - step * 10.,
                                "pageup" => values[i] + step * 10.,
                                "home" => min,
                                "end" => max,
                                _ => return,
                            };
                            cx.stop_propagation();
                            if let Some(then) = &then {
                                then(&moved(&values, i, snap(by, min, max, step)), window, cx)
                            }
                        })
                    });
                spot.child(knob)
            })
            .collect();
        let (from, to) = if count == 1 { (0., share(values[0])) } else { (share(values[0]), share(values[1])) };
        let rail = div()
            .relative()
            .w_full()
            .h(px(6.))
            .rounded(s.r_bar)
            .line(px(0.), CLEAR)
            .bg(c.foreground.opacity(0.18))
            .shadow(inside(&s.sh_well, px(0.)))
            .child(div().absolute().top_0().bottom_0().left(relative(from)).w(relative(to - from)).rounded(s.r_bar).bg(c.primary));
        let measure = track.clone();
        let (press, drag) = (at.clone(), at);
        let key = self.id.clone();
        let control = div()
            .id((self.id.clone(), "control"))
            .relative()
            .flex()
            .items_center()
            .h(px(32.))
            .w_full()
            .child(rail)
            .children(thumbs)
            .on_prepaint(move |b, _, cx| measure.update(cx, |t, _| t.at = b))
            .when(live, |d| {
                d.cursor_pointer()
                    .on_mouse_down(MouseButton::Left, move |e, window, cx| press(e.position, true, window, cx))
                    .on_drag(Held(key.clone()), |_, _, _, cx| cx.new(|_| Empty))
                    .on_drag_move::<Held>(move |e, window, cx| {
                        if e.drag(cx).0 == key {
                            drag(e.event.position, false, window, cx)
                        }
                    })
            });
        let shown = match values.as_slice() {
            [one] => words(*one).to_string(),
            [a, b] => format!("{} – {}", words(*a), words(*b)),
            _ => String::new(),
        };
        div()
            .flex()
            .flex_col()
            .w_full()
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .when(!self.silent, |d| {
                d.child(
                    div()
                        .flex()
                        .justify_between()
                        .gap(px(12.))
                        .text_size(m.fs_control)
                        .child(div().font_weight(FontWeight::SEMIBOLD).child(self.label.clone()))
                        .child(figures(div().text_color(c.muted_foreground)).child(shown)),
                )
            })
            .child(control)
    }
}
#[cfg(test)]
mod tests {
    use super::{moved, snap};
    #[test]
    fn steps_and_thumbs() {
        assert_eq!(snap(0.34, 0., 1., 0.25), 0.25);
        assert_eq!(snap(140., 0., 100., 1.), 100.);
        assert_eq!(moved(&[10., 20.], 0, 30.), [20., 20.]);
        assert_eq!(moved(&[10., 20.], 1, 5.), [10., 10.]);
    }
}
