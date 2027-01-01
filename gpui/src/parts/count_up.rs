use super::base::figures;
use crate::motion::since;
use gpui::prelude::*;
use gpui::{App, ElementId, Role, SharedString, Window, div, relative};
use std::rc::Rc;
use std::time::Duration;

/// How a number is written.
#[derive(Clone, Debug)]
struct Format {
    decimals: usize,
    thousands: char,
    point: char,
    before: SharedString,
    after: SharedString,
    percent: bool,
}
/// One sign of a number: a digit with the place it has, or what stands between them.
#[derive(Debug, PartialEq)]
struct Sign {
    sign: char,
    place: Option<i32>,
}
impl Format {
    /// The signs, how many of the digits stand after the point, and what the digits say without what is between them.
    fn signs(&self, value: f64) -> (Vec<Sign>, i32, f64) {
        let shown = if self.percent { value * 100. } else { value };
        let plain = format!("{:.*}", self.decimals, shown.abs());
        let (whole, small) = plain.split_once('.').unwrap_or((&plain, ""));
        let mut text = String::new();
        for (i, digit) in whole.chars().enumerate() {
            if i > 0 && (whole.len() - i) % 3 == 0 && self.thousands != '\0' {
                text.push(self.thousands);
            }
            text.push(digit);
        }
        if !small.is_empty() {
            text.push(self.point);
            text.push_str(small);
        }
        let digits = format!("{whole}{small}").parse().unwrap_or(0.);
        let mut place = (whole.len() + small.len()) as i32;
        let minus = (shown < 0. && digits > 0.).then_some('-');
        let after = if self.percent { Some('%') } else { None };
        let signs = minus
            .into_iter()
            .chain(self.before.chars())
            .map(|sign| (sign, false))
            .chain(text.chars().map(|sign| (sign, sign.is_ascii_digit())))
            .chain(after.into_iter().chain(self.after.chars()).map(|sign| (sign, false)))
            .map(|(sign, digit)| {
                let place = digit.then(|| {
                    place -= 1;
                    place
                });
                Sign { sign, place }
            })
            .collect();
        (signs, small.len() as i32, digits)
    }
}
/// Where the wheel for tens, hundreds and so on stands when the counter shows `value`. Like the wheels of a meter it only
/// goes on while the wheel to its right goes from nine to nought.
fn wheel(value: f64, place: i32) -> f64 {
    let x = value.abs() / 10_f64.powi(place);
    if place == 0 {
        return x % 10.;
    }
    let whole = (x + 1e-9).floor();
    let last = 10_f64.powi(-place);
    let turn = ((x - whole - (1. - last)) / last).max(0.);
    (whole % 10.) + turn.min(1.)
}
#[derive(Default)]
struct Rolling {
    to: Option<f64>,
    from: f64,
    shown: f64,
    done: bool,
}
/// A number on wheels, as on a meter. When it changes every wheel rolls to its new digit, the last one fastest. A screen
/// reader hears the number itself. With less movement it is simply there. It takes the letters round it.
#[derive(IntoElement)]
pub struct CountUp {
    id: ElementId,
    value: f64,
    from: f64,
    format: Format,
    time: Duration,
    on_end: Option<Rc<dyn Fn(&mut Window, &mut App)>>,
}
impl CountUp {
    pub fn new(id: impl Into<ElementId>, value: f64) -> Self {
        let format =
            Format { decimals: 0, thousands: ',', point: '.', before: "".into(), after: "".into(), percent: false };
        Self { id: id.into(), value, from: 0., format, time: Duration::from_millis(1400), on_end: None }
    }
    /// Where it begins the first time.
    pub fn from(mut self, from: f64) -> Self {
        self.from = from;
        self
    }
    pub fn decimals(mut self, decimals: usize) -> Self {
        self.format.decimals = decimals.min(8);
        self
    }
    /// What stands between thousands and before the decimals, such as `'.'` and `','`. `'\0'` for nothing between thousands.
    pub fn marks(mut self, thousands: char, point: char) -> Self {
        (self.format.thousands, self.format.point) = (thousands, point);
        self
    }
    /// Words before the number, such as "Rp ".
    pub fn before(mut self, words: impl Into<SharedString>) -> Self {
        self.format.before = words.into();
        self
    }
    /// Words after it, such as " km".
    pub fn after(mut self, words: impl Into<SharedString>) -> Self {
        self.format.after = words.into();
        self
    }
    /// 0.83 is written 83%.
    pub fn percent(mut self) -> Self {
        self.format.percent = true;
        self
    }
    /// How long it rolls.
    pub fn time(mut self, time: Duration) -> Self {
        self.time = time;
        self
    }
    pub fn on_end(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_end = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for CountUp {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let calm = cx.reduce_motion() || self.time.is_zero();
        let state = window.use_keyed_state((self.id.clone(), "rolling"), cx, |_, _| Rolling {
            shown: self.from,
            ..Rolling::default()
        });
        let value = self.value;
        let passed = since((self.id.clone(), "roll"), value.to_bits(), self.time, window, cx);
        let (shown, end) = state.update(cx, |s, _| {
            if s.to != Some(value) {
                (s.to, s.from, s.done) = (Some(value), s.shown, false);
            }
            let t = if calm { 1. } else { passed.as_secs_f64() / self.time.as_secs_f64() };
            // Quick at first, and a long soft end on which the last wheels can be read.
            let eased = 1. - (1. - t.min(1.)).powi(4);
            s.shown = if t >= 1. { value } else { s.from + (value - s.from) * eased };
            let end = t >= 1. && !std::mem::replace(&mut s.done, true);
            if t < 1. {
                s.done = false;
            }
            (s.shown, end)
        });
        if end && let Some(then) = self.on_end {
            window.defer(cx, move |window, cx| then(window, cx));
        }
        let (signs, small, digits) = self.format.signs(value);
        // How many steps of the last wheel one of the value is.
        let each = if value != 0. {
            digits / value.abs()
        } else {
            10_f64.powi(small) * if self.format.percent { 100. } else { 1. }
        };
        let steps = if shown == value { digits } else { shown.abs() * each };
        let read: String = signs.iter().map(|s| s.sign).collect();
        let cells = signs.iter().enumerate().map(|(i, one)| {
            let Some(place) = one.place else {
                // A comma shows once there is something before it.
                let next = signs[i + 1..].iter().find_map(|s| s.place);
                let before = signs[..i].iter().any(|s| s.place.is_some());
                let early = before && next.is_some_and(|next| next >= small && steps < 10_f64.powi(next + 1));
                return div()
                    .whitespace_nowrap()
                    .when(early, |d| d.opacity(0.))
                    .child(SharedString::from(one.sign.to_string()))
                    .into_any_element();
            };
            // Noughts before the number are not there yet.
            let early = place > small && steps < 10_f64.powi(place) * (1. - 10_f64.powi(-place));
            let column = div()
                .absolute()
                .left_0()
                .right_0()
                .top(relative(-wheel(steps, place) as f32))
                .h(relative(11.))
                .flex()
                .flex_col()
                .children((0..11).map(|n| {
                    div().flex_1().min_h_0().flex().justify_center().child(SharedString::from((n % 10).to_string()))
                }));
            div()
                .relative()
                .overflow_hidden()
                .when(early, |d| d.opacity(0.))
                // Its place: as wide and high as a digit.
                .child(div().opacity(0.).child("0"))
                .child(column)
                .into_any_element()
        });
        figures(div().id(self.id).role(Role::Label).aria_label(SharedString::from(read)).flex().flex_none()).children(cells)
    }
}
#[cfg(test)]
mod tests {
    use super::{CountUp, wheel};
    #[test]
    fn the_signs_of_a_number() {
        let (signs, small, digits) = CountUp::new("a", 0.).decimals(1).after(" km").format.signs(12480.25);
        assert_eq!(signs.iter().map(|s| s.sign).collect::<String>(), "12,480.2 km");
        assert_eq!((signs[0].place, signs[2].place, small, digits), (Some(5), None, 1, 124802.));
        let (signs, _, digits) = CountUp::new("a", 0.).percent().format.signs(0.83);
        assert_eq!(signs.iter().map(|s| s.sign).collect::<String>(), "83%");
        assert_eq!(digits, 83.);
    }
    #[test]
    fn a_wheel_goes_on_with_the_one_to_its_right() {
        assert_eq!(wheel(124., 0), 4.);
        assert_eq!(wheel(124., 1), 2.);
        assert!((wheel(129.5, 1) - 2.5).abs() < 1e-9);
        assert_eq!(wheel(130., 1), 3.);
    }
}
