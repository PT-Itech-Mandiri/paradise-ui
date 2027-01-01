use super::base::{Give, figures};
use super::bubble_slider::by_key;
use super::machine::{Enamel, housing, key, moulded, plate};
use crate::colour::hex;
use crate::motion::spring;
use crate::skin::{focus_of, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, MouseButton, Role, SharedString, Task, Window, black, div, linear_color_stop, linear_gradient, px};
use std::rc::Rc;
use std::time::Duration;

/// A counter like the one on a water meter, with a key on each side. Hold a key and it runs, faster the longer it is
/// held. You keep the value.
#[derive(IntoElement)]
pub struct RollStepper {
    id: ElementId,
    label: SharedString,
    value: u32,
    min: u32,
    max: u32,
    tone: Enamel,
    disabled: bool,
    on_change: Option<Give<u32>>,
}
impl RollStepper {
    /// `label` says what is counted.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), value: 0, min: 0, max: 999, tone: Enamel::Navy, disabled: false, on_change: None }
    }
    pub fn value(mut self, value: u32) -> Self {
        self.value = value;
        self
    }
    pub fn ends(mut self, min: u32, max: u32) -> Self {
        (self.min, self.max) = (min, max.max(min));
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
    pub fn on_change(mut self, then: impl Fn(&u32, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
/// Where the next turn ends: the nearest place that shows the digit, in the way the number goes.
fn next_turn(at: i64, digit: i64, up: bool) -> i64 {
    let way = (digit - at.rem_euclid(10) + 10) % 10;
    at + if up || way == 0 { way } else { way - 10 }
}
#[derive(Default)]
struct Run {
    /// The value now, for the key that is held.
    value: u32,
    up: bool,
    ran: bool,
    task: Option<Task<()>>,
}
impl RenderOnce for RollStepper {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let (min, max, live) = (self.min, self.max, !self.disabled);
        let value = self.value.clamp(min, max);
        let run = window.use_keyed_state((self.id.clone(), "run"), cx, |_, _| Run { value, up: true, ran: false, task: None });
        let up = run.update(cx, |r, _| {
            if r.value != value {
                (r.up, r.value) = (value > r.value, value);
            }
            r.up
        });
        let then = self.on_change.clone();
        let step = Rc::new(move |to: i64, window: &mut Window, cx: &mut App| {
            let to = to.clamp(min as i64, max as i64) as u32;
            if to != value
                && let Some(then) = &then
            {
                then(&to, window, cx)
            }
        });
        let places = max.to_string().len();
        let digits = format!("{value:0places$}");
        let round = moulded(&t, 0.7, 3., 8.);
        let mut wheels = figures(
            div()
                .relative()
                .flex()
                .h(px(40.))
                .overflow_hidden()
                .rounded(round)
                .bg(hex(0x1B1A1C))
                .text_color(hex(0xF3EEE4))
                .text_size(px(24.))
                .line_height(px(24.))
                .font_weight(FontWeight::EXTRA_BOLD),
        );
        for (i, digit) in digits.chars().enumerate() {
            let digit = digit.to_digit(10).unwrap_or(0) as i64;
            let place = digits.len() - i;
            let id: ElementId = (self.id.clone(), format!("wheel-{place}")).into();
            let turns = window.use_keyed_state((id.clone(), "turns"), cx, |_, _| digit);
            let to = turns.update(cx, |turns, _| {
                if turns.rem_euclid(10) != digit {
                    *turns = next_turn(*turns, digit, up);
                }
                *turns
            });
            let at = spring(id, to as f32, 320., 0.003, window, cx);
            let mut wheel = div()
                .relative()
                .h_full()
                .w(px(28.))
                .overflow_hidden()
                .when(place > 1, |d| d.border_r_2().border_color(black().opacity(0.7)));
            for n in 0..10 {
                // Each number at its shortest way from the middle, so the wheel has no end.
                let off = (n as f32 - at + 15.).rem_euclid(10.) - 5.;
                if off.abs() < 1.2 {
                    wheel = wheel.child(
                        div()
                            .absolute()
                            .left_0()
                            .right_0()
                            .top(px(off * 40.))
                            .h(px(40.))
                            .flex()
                            .items_center()
                            .justify_center()
                            .child(n.to_string()),
                    );
                }
            }
            wheels = wheels.child(wheel);
        }
        let shading = |angle: f32, from: f32| {
            linear_gradient(angle, linear_color_stop(black().opacity(from), 0.), linear_color_stop(black().opacity(0.), 1.))
        };
        let wheels = wheels
            .child(div().absolute().left_0().right_0().top_0().h(px(13.)).rounded_t(round).bg(shading(180., 0.62)))
            .child(div().absolute().left_0().right_0().bottom_0().h(px(11.)).rounded_b(round).bg(shading(0., 0.5)));
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let corner = moulded(&t, 1.1, 5., 13.);
        let keys = step.clone();
        let counter = plate(&h, &t)
            .id(self.id.clone())
            .role(Role::SpinButton)
            .aria_label(self.label.clone())
            .aria_numeric_value(value as f64)
            .aria_min_numeric_value(min as f64)
            .aria_max_numeric_value(max as f64)
            .relative()
            .rounded(corner)
            .p(px(5.))
            .pb(px(7.))
            .child(wheels)
            .when(ringed, |d| d.child(ring(&t, corner, px(3.))))
            .when(live, |d| {
                d.track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                    let key = e.keystroke.key.as_str();
                    if let Some(to) = by_key(key, value as f32, min as f32, max as f32, 1., 10.) {
                        cx.stop_propagation();
                        keys(to as i64, window, cx)
                    }
                })
            });
        let button = |by: i64, name: &str, icon: Icon, off: bool, window: &mut Window, cx: &mut App| {
            let off = off || !live;
            let one = key(
                (self.id.clone(), format!("{name}-key")).into(),
                format!("{name} {}", self.label),
                self.tone,
                px(44.),
                off,
                &t,
                window,
                cx,
            )
            .child(icon.size(px(20.)));
            if off {
                // A key that is held and comes to the end stops.
                return one;
            }
            let (down, up, out, click) = (run.clone(), run.clone(), run.clone(), run.clone());
            let (pressed, then) = (step.clone(), self.on_change.clone());
            one.on_mouse_down(MouseButton::Left, move |_, window, cx| {
                let run = down.clone();
                let then = then.clone();
                let task = window.spawn(cx, async move |cx| {
                    let mut wait = 380.;
                    loop {
                        cx.background_executor().timer(Duration::from_millis(wait as u64)).await;
                        let went = cx.update(|window, cx| {
                            let now = run.read(cx).value;
                            let to = (now as i64 + by).clamp(min as i64, max as i64) as u32;
                            if to == now {
                                return false;
                            }
                            run.update(cx, |r, _| r.ran = true);
                            if let Some(then) = &then {
                                then(&to, window, cx)
                            }
                            true
                        });
                        if !went.unwrap_or(false) {
                            return;
                        }
                        wait = (wait * 0.8_f32).max(45.);
                    }
                });
                down.update(cx, |r, _| (r.ran, r.task) = (false, Some(task)));
            })
            .on_mouse_up(MouseButton::Left, move |_, _, cx| up.update(cx, |r, _| r.task = None))
            .on_mouse_up_out(MouseButton::Left, move |_, _, cx| out.update(cx, |r, _| r.task = None))
            .on_click(move |e, window, cx| {
                // After it ran by itself the letting go counts no more.
                let ran = std::mem::take(&mut click.update(cx, |r, _| r.ran));
                if !ran || e.is_keyboard() {
                    pressed(value as i64 + by, window, cx)
                }
            })
        };
        let less = button(-1, "Less", Icon::Minus, value <= min, window, cx);
        let more = button(1, "More", Icon::Plus, value >= max, window, cx);
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(px(10.))
            .when(self.disabled, |d| d.opacity(0.5))
            .child(less)
            .child(counter)
            .child(more)
    }
}
#[cfg(test)]
mod tests {
    use super::next_turn;
    #[test]
    fn a_wheel_turns_the_way_the_number_goes() {
        assert_eq!(next_turn(9, 0, true), 10);
        assert_eq!(next_turn(10, 9, false), 9);
        assert_eq!(next_turn(3, 3, false), 3);
    }
}
