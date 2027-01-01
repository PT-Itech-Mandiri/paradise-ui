use super::base::{field, figures, pressable};
use crate::colour::mix;
use crate::feel::Feel;
use crate::skin::ring;
use crate::{Icon, InputState, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, Entity, Role, SharedString, Window, div, px};
use gpui_base::input::InputAccessibility;

/// A number with steps. The buttons go by one step, the arrow keys too, and with Shift by ten. What stands in it is the text of
/// the [`InputState`]; read it with [`NumberField::read`].
#[derive(IntoElement)]
pub struct NumberField {
    state: Entity<InputState>,
    label: SharedString,
    unit: Option<SharedString>,
    min: f64,
    max: f64,
    step: f64,
    invalid: bool,
}
impl NumberField {
    pub fn new(state: &Entity<InputState>, label: impl Into<SharedString>) -> Self {
        Self {
            state: state.clone(),
            label: label.into(),
            unit: None,
            min: f64::MIN,
            max: f64::MAX,
            step: 1.,
            invalid: false,
        }
    }
    /// Stands behind the number.
    pub fn unit(mut self, unit: impl Into<SharedString>) -> Self {
        self.unit = Some(unit.into());
        self
    }
    pub fn min(mut self, min: f64) -> Self {
        self.min = min;
        self
    }
    pub fn max(mut self, max: f64) -> Self {
        self.max = max;
        self
    }
    pub fn step(mut self, step: f64) -> Self {
        self.step = step;
        self
    }
    pub fn invalid(mut self, invalid: bool) -> Self {
        self.invalid = invalid;
        self
    }
    /// The number that stands in the field, if there is one.
    pub fn read(state: &Entity<InputState>, cx: &App) -> Option<f64> {
        state.read(cx).value().trim().replace(',', "").parse().ok()
    }
}
/// The number a step leads to: counted from what is there, kept between the two ends, without the crumbs of binary sums.
fn stepped(now: Option<f64>, by: f64, min: f64, max: f64) -> f64 {
    let to = match now {
        Some(now) => now + by,
        None if min > f64::MIN => min,
        None => by.max(0.),
    };
    ((to * 1e9).round() / 1e9).clamp(min, max)
}
impl RenderOnce for NumberField {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let id: ElementId = ("number-field", self.state.entity_id()).into();
        let (disabled, focus) = self.state.update(cx, |state, _| {
            state.set_accessibility(InputAccessibility::new(Some(Role::SpinButton)).with_label(Some(self.label.clone())));
            let p = state.presentation();
            (p.is_disabled(), p.focus_handle().clone())
        });
        let feel = Feel::of(&id, !disabled, &t, window, cx);
        let line = if self.invalid { c.destructive } else { mix(c.input, c.foreground.opacity(0.7), feel.hover) };
        let now = Self::read(&self.state, cx);
        let (min, max) = (self.min, self.max);
        let go = {
            let state = self.state.clone();
            move |by: f64, window: &mut Window, cx: &mut App| {
                state.update(cx, |state, cx| {
                    let now = state.value().trim().replace(',', "").parse().ok();
                    state.set_value(stepped(now, by, min, max).to_string(), window, cx);
                })
            }
        };
        let step = |name: &'static str, icon: Icon, words: &str, by: f64, end: bool, window: &mut Window, cx: &mut App| {
            let off = disabled || (end && now.is_some_and(|n| if by < 0. { n <= min } else { n >= max }));
            let go = go.clone();
            let then: super::base::Then = std::rc::Rc::new(move |window, cx| go(by, window, cx));
            let (button, ringed) =
                pressable(&(id.clone(), name).into(), format!("{words} {}", self.label), off, Some(then), window, cx);
            let (over, ink) = (c.accent, c.foreground);
            button
                .relative()
                .flex_none()
                .justify_center()
                .w(m.h_md)
                .h_full()
                .text_color(c.muted_foreground)
                .when(off, |d| d.opacity(0.4))
                .when(!off, |d| d.hover(move |d| d.bg(over).text_color(ink)))
                .child(icon.size(px(16.)))
                .when(ringed, |d| d.child(super::base::ring_inside(&t, s.r_item)))
        };
        let less = step("less", Icon::Minus, "Less", -self.step, true, window, cx);
        let more = step("more", Icon::Plus, "More", self.step, true, window, cx);
        let typed = figures(div().flex_1().min_w_0().child(gpui_base::Input::new(&self.state)));
        // Behind a unit the number ends where the unit begins.
        let typed = if self.unit.is_some() { typed.text_right() } else { typed.text_center() };
        let keys = go.clone();
        let by = self.step;
        let one = field(&t, line, c.card)
            .id(id.clone())
            .when(disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .capture_key_down(move |e, window, cx| {
                let times = if e.keystroke.modifiers.shift { 10. } else { 1. };
                let way = match e.keystroke.key.as_str() {
                    "up" => 1.,
                    "down" => -1.,
                    _ => return,
                };
                cx.stop_propagation();
                keys(way * by * times, window, cx);
            })
            .child(less)
            .child(typed)
            .children(self.unit.map(|unit| {
                div().flex_1().pl(px(4.)).text_size(m.fs_small).text_color(c.muted_foreground).child(unit)
            }))
            .child(more)
            .when(focus.is_focused(window), |d| d.child(ring(&t, s.r_field, px(2.))));
        feel.wire(one)
    }
}
#[cfg(test)]
mod tests {
    use super::stepped;
    #[test]
    fn steps_stay_between_the_ends() {
        assert_eq!(stepped(Some(0.1), 0.2, 0., 1.), 0.3);
        assert_eq!(stepped(Some(99.), 10., 0., 100.), 100.);
        assert_eq!(stepped(None, 1., 5., 100.), 5.);
        assert_eq!(stepped(None, -1., f64::MIN, f64::MAX), 0.);
    }
}
