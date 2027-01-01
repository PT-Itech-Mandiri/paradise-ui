//! What moves by itself: springs that never go past their mark, a clock for what goes round, and one for what happens once.
//! Time is the executor's, so the pictures without a screen can step through it.
// Until the parts of this batch are in.
#![allow(dead_code)]

use gpui::{App, ElementId, Window};
use std::time::{Duration, Instant};

/// Where something is and how fast it goes.
#[derive(Clone, Copy, Debug, Default)]
struct Body {
    at: f32,
    speed: f32,
    to: f32,
    seen: Option<Instant>,
}
/// A critically damped spring after `time` seconds: as quick as a spring can be without going past. A throw that would
/// carry it over the mark stops on it.
fn step(at: f32, speed: f32, to: f32, stiffness: f32, time: f32) -> (f32, f32) {
    let w = stiffness.max(1.).sqrt();
    let x = at - to;
    let c = speed + w * x;
    let e = (-w * time).exp();
    let (next, fast) = ((x + c * time) * e, (speed - w * c * time) * e);
    if x != 0. && next * x < 0. { (to, 0.) } else { (to + next, fast) }
}
/// A value that goes after `to` on a spring. `stiffness` is the web's: 300 to 900. With less movement it is there at once.
/// It begins where it is asked to be first. `near` is how close counts as there, in the unit of the value.
pub(crate) fn spring(id: impl Into<ElementId>, to: f32, stiffness: f32, near: f32, window: &mut Window, cx: &mut App) -> f32 {
    let body = window.use_keyed_state((id.into(), "spring"), cx, |_, _| Body { at: to, to, ..Body::default() });
    let now = cx.background_executor().now();
    let calm = cx.reduce_motion();
    let (at, moving) = body.update(cx, |b, _| {
        let time = b.seen.map_or(0., |seen| now.saturating_duration_since(seen).as_secs_f32().min(0.05));
        if calm {
            (b.at, b.speed) = (to, 0.);
        } else if b.to == to {
            (b.at, b.speed) = step(b.at, b.speed, to, stiffness, time);
        }
        b.to = to;
        if (b.at - to).abs() <= near && b.speed.abs() <= near * 10. {
            (b.at, b.speed) = (to, 0.);
        }
        let moving = b.at != to;
        b.seen = moving.then_some(now);
        (b.at, moving)
    });
    if moving {
        window.request_animation_frame();
    }
    at
}
/// Puts a spring where the hand is, so that it goes on from there when it is let go.
pub(crate) fn hold(id: impl Into<ElementId>, at: f32, speed: f32, window: &mut Window, cx: &mut App) {
    let body = window.use_keyed_state((id.into(), "spring"), cx, |_, _| Body { at, to: at, ..Body::default() });
    body.update(cx, |b, _| *b = Body { at, speed, to: at, seen: None });
}
#[derive(Default)]
struct Since<K> {
    key: Option<K>,
    from: Option<Instant>,
}
/// The time since `key` became what it is now, and it draws again until `long` has passed. For what happens once: a tick
/// that is drawn, a wait, a page that fills. The first drawing of a `key` counts as its start.
pub(crate) fn since<K: PartialEq + Clone + 'static>(
    id: impl Into<ElementId>,
    key: K,
    long: Duration,
    window: &mut Window,
    cx: &mut App,
) -> Duration {
    let state = window.use_keyed_state((id.into(), "since"), cx, |_, _| Since::<K> { key: None, from: None });
    let now = cx.background_executor().now();
    let passed = state.update(cx, |s, _| {
        if s.key.as_ref() != Some(&key) {
            (s.key, s.from) = (Some(key), Some(now));
        }
        s.from.map_or(Duration::ZERO, |from| now.saturating_duration_since(from))
    });
    if passed < long {
        window.request_animation_frame();
    }
    passed.min(long)
}
/// What goes round for as long as it is shown: from 0 up to 1 every `period`, only ever forwards.
pub(crate) fn cycle(id: impl Into<ElementId>, period: Duration, window: &mut Window, cx: &mut App) -> f32 {
    let from = window.use_keyed_state((id.into(), "cycle"), cx, |_, cx| cx.background_executor().now());
    let passed = cx.background_executor().now().saturating_duration_since(*from.read(cx));
    window.request_animation_frame();
    (passed.as_secs_f64() / period.as_secs_f64().max(0.001)).fract() as f32
}

#[cfg(test)]
mod tests {
    use super::step;
    #[test]
    fn a_spring_never_goes_past() {
        for (speed, stiffness) in [(0., 300.), (5000., 300.), (-40., 900.)] {
            let (mut at, mut v) = (0_f32, speed);
            for _ in 0..200 {
                (at, v) = step(at, v, 100., stiffness, 1. / 60.);
                assert!(at <= 100., "{at}");
            }
            assert!((at - 100.).abs() < 0.5, "{at}");
        }
    }
}
