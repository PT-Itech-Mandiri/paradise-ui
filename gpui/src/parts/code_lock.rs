use super::base::Then;
use super::machine::{Enamel, Phase, grip_of, gripped, moulded, paint};
use crate::colour::{hex, shadow};
use crate::draw::{arc_points, drawing};
use crate::motion::{since, spring};
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, Entity, FontWeight, Role, SharedString, Window, black, div, linear_color_stop, linear_gradient, px};
use std::rc::Rc;
use std::time::Duration;

const HIGH: f32 = 46.;
#[derive(Default)]
struct Lock {
    code: String,
    state: State,
    /// Counts the tries, so each wrong one shakes anew.
    tries: usize,
}
#[derive(Clone, Copy, Default, PartialEq)]
enum State {
    #[default]
    Shut,
    Open,
    Wrong,
}
type Check = Rc<dyn Fn(&str, &mut Window, &mut App) -> bool>;

/// A combination lock for a short code: a release, a PIN, a pickup number. Type it, paste it, or turn the wheels. The
/// right one lets the shackle jump open, a wrong one shakes the lock and turns it back.
#[derive(IntoElement)]
pub struct CodeLock {
    id: ElementId,
    label: SharedString,
    length: usize,
    right: SharedString,
    wrong: SharedString,
    tone: Enamel,
    disabled: bool,
    check: Option<Check>,
    on_open: Option<Then>,
}
impl CodeLock {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            length: 4,
            right: "Open".into(),
            wrong: "That is not the code".into(),
            tone: Enamel::Navy,
            disabled: false,
            check: None,
            on_open: None,
        }
    }
    pub fn length(mut self, length: usize) -> Self {
        self.length = length.clamp(1, 12);
        self
    }
    /// Says whether a code is right. It is called when all the wheels are set.
    pub fn check(mut self, check: impl Fn(&str, &mut Window, &mut App) -> bool + 'static) -> Self {
        self.check = Some(Rc::new(check));
        self
    }
    pub fn right(mut self, words: impl Into<SharedString>) -> Self {
        self.right = words.into();
        self
    }
    pub fn wrong(mut self, words: impl Into<SharedString>) -> Self {
        self.wrong = words.into();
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
    pub fn on_open(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_open = Some(Rc::new(then));
        self
    }
}
/// What the wheels show after `text` was put in: digits only, as many as there are wheels.
fn digits(text: &str, length: usize) -> String {
    text.chars().filter(char::is_ascii_digit).take(length).collect()
}
struct Ask {
    lock: Entity<Lock>,
    length: usize,
    check: Option<Check>,
    on_open: Option<Then>,
}
impl Ask {
    fn put(&self, next: String, window: &mut Window, cx: &mut App) {
        let next = digits(&next, self.length);
        let (state, same) = {
            let l = self.lock.read(cx);
            (l.state, l.code == next)
        };
        if same || state == State::Open {
            return;
        }
        let full = next.len() == self.length;
        self.lock.update(cx, |l, cx| {
            (l.code, l.state) = (next.clone(), State::Shut);
            cx.notify();
        });
        if full {
            self.ask(next, window, cx)
        }
    }
    fn ask(&self, code: String, window: &mut Window, cx: &mut App) {
        let ok = self.check.as_ref().is_some_and(|check| check(&code, window, cx));
        self.lock.update(cx, |l, cx| {
            l.state = if ok { State::Open } else { State::Wrong };
            l.tries += 1;
            cx.notify();
        });
        if ok && let Some(then) = &self.on_open {
            then(window, cx)
        }
    }
}
impl RenderOnce for CodeLock {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let length = self.length;
        let lock = window.use_keyed_state((self.id.clone(), "lock"), cx, |_, _| Lock::default());
        let (code, state, tries) = {
            let l = lock.read(cx);
            (l.code.clone(), l.state, l.tries)
        };
        let calm = cx.reduce_motion();
        // A wrong one shakes, and after a moment the wheels go back to blank.
        let mut shake = 0.;
        if state == State::Wrong {
            let passed = since((self.id.clone(), "wrong"), tries, Duration::from_millis(520), window, cx).as_secs_f32();
            if !calm {
                shake = 9. * (passed * std::f32::consts::TAU * 7.).sin() * (-passed * 8.).exp();
            }
            if passed >= 0.52 {
                lock.update(cx, |l, cx| {
                    if l.state == State::Wrong && l.tries == tries {
                        l.code.clear();
                        cx.notify();
                    }
                });
            }
        }
        let open = state == State::Open;
        let lift = spring((self.id.clone(), "lift"), if open { 1. } else { 0. }, 620., 0.003, window, cx);
        let (focus, _) = focus_of(&self.id, window, cx);
        let focused = focus.is_focused(window);
        let ringed = focused && window.last_input_was_keyboard();
        let grip = grip_of(&self.id, window, cx);
        let p = paint(self.tone, &t);
        let width = (length as f32 * 42. + 28.).max(168.);
        let steel = hex(if t.dark { 0x747981 } else { 0x8B9098 });
        let shackle = drawing(move |pen| {
            let (w, _) = pen.size();
            let mid = w / 2.;
            let up = lift * 15.;
            let top = 17. - up + 45.;
            // The legs and the bow are one thick line through the middle of the steel.
            let mut points = vec![(mid - 38.5, 17. - up + 62.)];
            points.extend(arc_points((mid, top), 38.5, -90., 90.));
            points.push((mid + 38.5, 17. - up + 62.));
            pen.line(&points, 13., steel);
            pen.arc((mid, top), 42., 20., 90., 6., black().opacity(0.18));
            pen.rect(mid + 32., 17. - up + 42., 6., 7., 2., hex(0x4B4F57));
        });
        let ink = hex(0x8A847B);
        let active = (focused && !open).then(|| code.len().min(length - 1));
        let chars: Vec<char> = code.chars().collect();
        let mut wheels = div().absolute().inset_0().flex();
        for i in 0..length {
            let digit = chars.get(i).and_then(|c| c.to_digit(10));
            // A blank and ten digits, on one strip.
            let place = digit.map_or(0., |d| d as f32 + 1.);
            let at = spring((self.id.clone(), format!("wheel-{i}")), place, 320., 0.003, window, cx);
            let mut wheel = div()
                .relative()
                .h_full()
                .flex_1()
                .overflow_hidden()
                .when(i > 0, |d| d.border_l_1().border_color(black().opacity(0.7)))
                .when(i + 1 < length, |d| d.border_r_1().border_color(black().opacity(0.7)));
            for face in 0..11 {
                let off = face as f32 - at;
                if off.abs() >= 1.1 {
                    continue;
                }
                let cell = div().absolute().left_0().right_0().top(px(off * HIGH)).h(px(HIGH)).flex().items_center().justify_center();
                wheel = wheel.child(if face == 0 {
                    cell.child(div().w(px(12.)).h(px(3.)).rounded_full().bg(ink))
                } else {
                    cell.child((face - 1).to_string())
                });
            }
            if active == Some(i) {
                wheel = wheel.child(div().absolute().left(px(8.)).right(px(8.)).bottom(px(5.)).h(px(3.)).rounded_full().bg(hex(0xF0BE00)));
            }
            wheels = wheels.child(wheel);
        }
        let corner = moulded(&t, 0.7, 3., 8.);
        let shading = |from: f32, to: f32, angle: f32| {
            linear_gradient(angle, linear_color_stop(black().opacity(from), 0.), linear_color_stop(black().opacity(0.), to))
        };
        let ask = Rc::new(Ask { lock: lock.clone(), length, check: self.check, on_open: self.on_open });
        let (keys, taken) = (ask.clone(), lock.clone());
        let turned = grip.clone();
        let window_ = div()
            .id((self.id.clone(), "wheels"))
            .role(Role::TextInput)
            .aria_label(self.label.clone())
            .aria_value(code.clone())
            .relative()
            .w_full()
            .h(px(HIGH))
            .rounded(corner)
            .bg(hex(0x23211F))
            .text_color(hex(0xF4EFE6))
            .text_size(px(24.))
            .font_weight(FontWeight::EXTRA_BOLD)
            .child(wheels)
            .child(div().absolute().left_0().right_0().top_0().h(px(18.)).rounded_t(corner).bg(shading(0.6, 1., 180.)))
            .child(div().absolute().left_0().right_0().bottom_0().h(px(16.)).rounded_b(corner).bg(shading(0.5, 1., 0.)))
            .when(ringed, |d| d.child(ring(&t, corner, px(3.))))
            .when(!self.disabled, |d| {
                d.cursor_pointer().track_focus(&focus.clone().tab_stop(true)).on_key_down(move |e, window, cx| {
                    let code = taken.read(cx).code.clone();
                    let k = &e.keystroke;
                    let next = match k.key.as_str() {
                        "backspace" => code.get(..code.len().saturating_sub(1)).unwrap_or("").to_string(),
                        "v" if k.modifiers.control || k.modifiers.platform => {
                            cx.read_from_clipboard().and_then(|c| c.text()).map_or(code, |text| digits(&text, length))
                        }
                        _ => match k.key_char.as_deref().or(Some(k.key.as_str())) {
                            Some(c) if c.len() == 1 && c.chars().all(|c| c.is_ascii_digit()) => format!("{code}{c}"),
                            _ => return,
                        },
                    };
                    cx.stop_propagation();
                    keys.put(next, window, cx)
                })
            });
        let window_ = if self.disabled || open {
            window_.into_any_element()
        } else {
            let lock = lock.clone();
            gripped(window_, &self.id, &grip, move |pull, window, cx| {
                let code = lock.read(cx).code.clone();
                match pull.phase {
                    Phase::Down => {
                        let i = (((pull.x + pull.wide / 2.) / pull.wide * length as f32).floor().max(0.) as usize).min(length - 1);
                        let was = code.chars().nth(i).and_then(|c| c.to_digit(10)).unwrap_or(0);
                        turned.update(cx, |g, _| (g.index, g.start) = (i, was as f32));
                    }
                    Phase::Move => {
                        let (moved, i, was) = {
                            let g = turned.read(cx);
                            (g.moved, g.index, g.start as i32)
                        };
                        if !moved || i > code.len() {
                            return;
                        }
                        let digit = (was - (pull.dy / 22.).round() as i32).rem_euclid(10).to_string();
                        let mut next: Vec<String> = code.chars().map(String::from).collect();
                        match next.get_mut(i) {
                            Some(one) => *one = digit,
                            None => next.push(digit),
                        }
                        // Only the wheels turn under the hand. The lock is asked when it is let go.
                        lock.update(cx, |l, cx| {
                            (l.code, l.state) = (next.concat(), State::Shut);
                            cx.notify();
                        });
                    }
                    Phase::Up => {
                        if turned.read(cx).moved && code.len() == length {
                            ask.ask(code, window, cx)
                        }
                    }
                }
            })
            .into_any_element()
        };
        let words = match state {
            State::Open => self.right,
            State::Wrong => self.wrong,
            State::Shut => self.label,
        };
        div()
            .flex()
            .flex_col()
            .flex_none()
            .items_center()
            .w(px(width))
            .when(self.disabled, |d| d.opacity(0.5))
            .child(shackle.w_full().h(px(66.)))
            .child(
                div()
                    .relative()
                    .left(px(shake))
                    .w_full()
                    .p(px(14.))
                    .pb(px(16.))
                    .rounded(moulded(&t, 1.3, 5., 15.))
                    .bg(p.cap)
                    .text_color(p.on)
                    .shadow(vec![
                        shadow(0., 1., 0., 0., p.rim, true),
                        shadow(0., 7., 0., 0., p.wall, false),
                        shadow(0., 10., 12., 0., black().opacity(0.22), false),
                    ])
                    .child(window_)
                    .child(
                        div()
                            .id((self.id.clone(), "words"))
                            .role(Role::Status)
                            .aria_label(words.clone())
                            .mt(px(8.))
                            .min_h(px(32.))
                            .flex()
                            .items_center()
                            .justify_center()
                            .text_center()
                            .text_size(px(13.))
                            .line_height(px(16.))
                            .font_weight(FontWeight::BOLD)
                            // Wraps on a narrow lock.
                            .child(div().w_full().child(words)),
                    ),
            )
    }
}
#[cfg(test)]
mod tests {
    use super::digits;
    #[test]
    fn only_digits_and_no_more_than_the_wheels() {
        assert_eq!(digits("a1-2 3456", 4), "1234");
        assert_eq!(digits("", 4), "");
    }
}
