use super::base::Give;
use super::machine::{Phase, grip_of, gripped, housing, moulded, plate};
use crate::colour::hex;
use crate::draw::drawing;
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, black, div, linear_color_stop, linear_gradient, px};
use std::rc::Rc;
use std::time::{Duration, Instant};

/// Height of a line where it is nearest, and how far apart two lines are on the drum, in degrees.
const LINE: f32 = 38.;
const APART: f32 = 27.;
/// How high the window of a drum is.
const HIGH: f32 = 147.;

/// One drum of a [`DrumPicker`].
#[derive(Clone)]
pub struct DrumColumn {
    label: SharedString,
    options: Vec<SharedString>,
    wide: bool,
}
impl DrumColumn {
    pub fn new(label: impl Into<SharedString>, options: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        Self { label: label.into(), options: options.into_iter().map(Into::into).collect(), wide: false }
    }
    /// Wider, for words.
    pub fn wide(mut self) -> Self {
        self.wide = true;
        self
    }
}
/// Drums in a housing, for a time, a date or a size. Throw one and it runs out and stops on a line. Typing jumps to what
/// starts with those letters or digits. You keep the value: for each drum the number of its line.
#[derive(IntoElement)]
pub struct DrumPicker {
    id: ElementId,
    label: SharedString,
    columns: Vec<DrumColumn>,
    value: Vec<usize>,
    disabled: bool,
    on_change: Option<Give<Vec<usize>>>,
}
impl DrumPicker {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), columns: vec![], value: vec![], disabled: false, on_change: None }
    }
    pub fn column(mut self, column: DrumColumn) -> Self {
        self.columns.push(column);
        self
    }
    /// The line of each drum, counted from 0.
    pub fn value(mut self, value: impl Into<Vec<usize>>) -> Self {
        self.value = value.into();
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Vec<usize>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
#[derive(Default)]
struct Typed {
    text: String,
    at: Option<Instant>,
}
/// The line that starts with what was typed.
fn hit(options: &[SharedString], typed: &str) -> Option<usize> {
    options.iter().position(|o| o.to_lowercase().starts_with(typed))
}
impl RenderOnce for DrumPicker {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let c = &t.colours;
        let radius = LINE / (APART.to_radians());
        let mut value = self.value;
        value.resize(self.columns.len(), 0);
        let count = self.columns.len();
        let mut drums = vec![];
        for (n, column) in self.columns.into_iter().enumerate() {
            let id: ElementId = (self.id.clone(), format!("drum-{n}")).into();
            let last = column.options.len().saturating_sub(1);
            let at = value[n].min(last);
            let pick = {
                let (then, value) = (self.on_change.clone(), value.clone());
                Rc::new(move |line: usize, window: &mut Window, cx: &mut App| {
                    if line != at
                        && let Some(then) = &then
                    {
                        let mut next = value.clone();
                        next[n] = line;
                        then(&next, window, cx)
                    }
                })
            };
            let grip = grip_of(&id, window, cx);
            let spin: ElementId = (id.clone(), "spin").into();
            let x = {
                let g = grip.read(cx);
                if g.held {
                    let x = g.value;
                    hold(spin, x, 0., window, cx);
                    x
                } else {
                    spring(spin, at as f32, 210., 0.005, window, cx)
                }
            };
            let (focus, ringed) = focus_of(&id, window, cx);
            let typed = window.use_keyed_state((id.clone(), "typed"), cx, |_, _| Typed::default());
            let corner = moulded(&t, 0.8, 3., 9.);
            let mut drum = div()
                .id(id.clone())
                .role(Role::SpinButton)
                .aria_label(column.label.clone())
                .aria_value(column.options.get(at).cloned().unwrap_or_default())
                .aria_numeric_value(at as f64)
                .aria_min_numeric_value(0.)
                .aria_max_numeric_value(last as f64)
                .relative()
                .flex_none()
                .w(px(if column.wide { 124. } else { 68. }))
                .h(px(HIGH))
                .overflow_hidden()
                .rounded(corner)
                .bg(hex(0x23211F))
                .text_color(hex(0xF4EFE6))
                .text_size(px(20.))
                .font_weight(FontWeight::EXTRA_BOLD);
            for (i, option) in column.options.iter().enumerate() {
                let deg = (i as f32 - x) * APART;
                if deg.abs() > 84. {
                    continue;
                }
                let a = deg.to_radians();
                drum = drum.child(
                    div()
                        .absolute()
                        .left_0()
                        .right_0()
                        .top(px(HIGH / 2. - LINE / 2. + a.sin() * radius))
                        .h(px(LINE))
                        .flex()
                        .items_center()
                        .justify_center()
                        .whitespace_nowrap()
                        // The lines further round are smaller and fade away.
                        .text_size(px(20. * (0.7 + 0.3 * a.cos())))
                        .opacity(0.18 + 0.82 * a.cos().max(0.).powf(2.4))
                        .child(option.clone()),
                );
            }
            let dark = |angle: f32, from: f32| {
                linear_gradient(angle, linear_color_stop(black().opacity(from), 0.), linear_color_stop(black().opacity(0.), 1.))
            };
            let keys = pick.clone();
            let options = column.options.clone();
            let drum = drum
                .child(div().absolute().left_0().right_0().top_0().h(px(56.)).rounded_t(corner).bg(dark(180., 0.75)))
                .child(div().absolute().left_0().right_0().bottom_0().h(px(53.)).rounded_b(corner).bg(dark(0., 0.68)))
                .when(ringed, |d| d.child(ring(&t, corner, px(0.))))
                .when(!self.disabled, |d| {
                    d.cursor_pointer().track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                        let k = &e.keystroke;
                        let to = match k.key.as_str() {
                            "up" | "right" => Some((at + 1).min(last)),
                            "down" | "left" => Some(at.saturating_sub(1)),
                            "pageup" => Some((at + 5).min(last)),
                            "pagedown" => Some(at.saturating_sub(5)),
                            "home" => Some(0),
                            "end" => Some(last),
                            key if key.chars().count() == 1 && !k.modifiers.control && !k.modifiers.platform => {
                                let now = cx.background_executor().now();
                                let text = typed.update(cx, |typed, _| {
                                    if typed.at.is_none_or(|at| now.saturating_duration_since(at) > Duration::from_millis(900)) {
                                        typed.text.clear();
                                    }
                                    typed.text.push_str(&key.to_lowercase());
                                    typed.at = Some(now);
                                    typed.text.clone()
                                });
                                hit(&options, &text)
                            }
                            _ => return,
                        };
                        cx.stop_propagation();
                        if let Some(to) = to {
                            keys(to, window, cx)
                        }
                    })
                });
            let drum = if self.disabled {
                drum.into_any_element()
            } else {
                let held = grip.clone();
                gripped(drum, &id, &grip, move |pull, window, cx| {
                    let now = cx.background_executor().now();
                    match pull.phase {
                        Phase::Down => held.update(cx, |g, _| (g.start, g.value, g.last, g.at) = (x, x, 0., Some(now))),
                        Phase::Move => held.update(cx, |g, _| {
                            let raw = g.start - pull.dy / LINE;
                            let end = last as f32;
                            let over = if raw < 0. { raw } else if raw > end { raw - end } else { 0. };
                            g.value = raw - over * 0.68;
                            let time = g.at.map_or(0.016, |at| now.saturating_duration_since(at).as_secs_f32()).max(0.008);
                            g.speed = g.speed * 0.4 + (pull.dy - g.last) / time * 0.6;
                            (g.last, g.at) = (pull.dy, Some(now));
                        }),
                        Phase::Up => {
                            let (moved, value, speed, still) = {
                                let g = held.read(cx);
                                let still = g.at.is_some_and(|at| now.saturating_duration_since(at) > Duration::from_millis(100));
                                (g.moved, g.value, g.speed, still)
                            };
                            let to = if moved {
                                value - if still { 0. } else { speed / LINE * 0.17 }
                            } else {
                                // A press on a line above or below brings it to the middle.
                                let far = if pull.y.abs() < LINE * 0.6 { 0. } else if pull.y.abs() > LINE * 1.35 { 2. } else { 1. };
                                x.round() + far * pull.y.signum()
                            };
                            pick((to.round().max(0.) as usize).min(last), window, cx)
                        }
                    }
                })
                .into_any_element()
            };
            drums.push(
                div()
                    .flex()
                    .flex_col()
                    .items_center()
                    .gap(px(6.))
                    .child(div().text_size(px(12.)).font_weight(FontWeight::BOLD).text_color(c.foreground.opacity(0.8)).child(column.label))
                    .child(drum),
            );
        }
        // Two pointers on the housing say which line counts.
        let lead = c.primary;
        let pointer = move |right: bool| {
            drawing(move |pen| {
                let points = if right { [(10., 0.), (0., 7.), (10., 14.)] } else { [(0., 0.), (10., 7.), (0., 14.)] };
                pen.fill(&points, lead)
            })
            .absolute()
            .bottom(px(16. + (HIGH - 14.) / 2.))
            .w(px(10.))
            .h(px(14.))
        };
        plate(&h, &t)
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label)
            .relative()
            .flex()
            .flex_none()
            .justify_center()
            .gap(px(8.))
            .px(px(20.))
            .pt(px(12.))
            .pb(px(16.))
            .rounded(moulded(&t, 1.2, 4., 14.))
            .when(self.disabled, |d| d.opacity(0.5))
            .children(drums)
            .when(count > 0, |d| d.child(pointer(false).left(px(4.))).child(pointer(true).right(px(4.))))
    }
}
#[cfg(test)]
mod tests {
    use super::hit;
    #[test]
    fn letters_find_a_line() {
        let days: Vec<gpui::SharedString> = ["Tuesday", "Thursday"].map(Into::into).into();
        assert_eq!(hit(&days, "th"), Some(1));
        assert_eq!(hit(&days, "x"), None);
    }
}
