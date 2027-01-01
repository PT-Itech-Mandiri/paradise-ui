//! What the showpieces share: the colours of painted things, cards, and a hand that takes something and lets it go.

use crate::Theme;
use crate::colour::mix;
use gpui::prelude::*;
use gpui::{
    AnyElement, App, Bounds, DispatchPhase, ElementId, Entity, Hsla, MouseButton, MouseMoveEvent, MouseUpEvent, Pixels, Point,
    Size, Window, canvas, px, size,
};
use std::rc::Rc;
use std::time::Instant;

/// The paint of a cap, a stamp or a strip.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Paint {
    Cream,
    #[default]
    Navy,
    Red,
    Teal,
    Yellow,
}
impl Paint {
    pub(super) fn colour(self, t: &Theme) -> Hsla {
        let c = &t.colours;
        let hex = crate::colour::hex;
        match self {
            Self::Red => hex(0xd2181f),
            Self::Navy => hex(0x2a4f84),
            Self::Teal => hex(0x1f7672),
            Self::Yellow => hex(0xf0be00),
            Self::Cream if t.dark => mix(c.background, c.foreground, 0.84),
            Self::Cream => mix(c.background, c.foreground, 0.07),
        }
    }
}
/// What holds the caps, from the colours of the look.
pub(super) struct Housing {
    pub body: Hsla,
    pub body_dim: Hsla,
    pub slot: Hsla,
}
pub(super) fn housing(t: &Theme) -> Housing {
    let (bg, fg) = (t.colours.background, t.colours.foreground);
    let black = gpui::black();
    if t.dark {
        Housing { body: mix(bg, fg, 0.18), body_dim: mix(bg, black, 0.28), slot: mix(bg, black, 0.6) }
    } else {
        Housing { body: mix(bg, fg, 0.13), body_dim: mix(bg, fg, 0.24), slot: mix(bg, fg, 0.84) }
    }
}
/// What is on a card: drawn to fill `size`, its corners rounded by `corner`.
pub type CardFace = Rc<dyn Fn(Size<Pixels>, Pixels) -> AnyElement>;
/// One card of a hand, a pile or a deck.
#[derive(Clone)]
pub struct ShowCard {
    pub id: gpui::SharedString,
    /// Written under a pile and read aloud.
    pub name: gpui::SharedString,
    pub face: CardFace,
    pub disabled: bool,
}
impl ShowCard {
    pub fn new<E: IntoElement>(
        id: impl Into<gpui::SharedString>,
        name: impl Into<gpui::SharedString>,
        face: impl Fn(Size<Pixels>, Pixels) -> E + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            name: name.into(),
            face: Rc::new(move |size, corner| face(size, corner).into_any_element()),
            disabled: false,
        }
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}
/// The corner of a card, as the web's 6% of the width.
pub(super) fn card_corner(wide: f32) -> Pixels {
    px(wide * 0.06)
}
/// A number from -1 to 1 that is always the same for the same word: how one card lies a little askew.
pub(super) fn askew(word: &str, more: u32) -> f32 {
    let mut h = 2_166_136_261_u32 ^ more;
    for one in word.encode_utf16() {
        h = (h ^ one as u32).wrapping_mul(16_777_619);
    }
    h = (h ^ (h >> 15)).wrapping_mul(2_246_822_507);
    (h as f64 / u32::MAX as f64 * 2. - 1.) as f32
}
/// How large something was last drawn, and where. Zero before the first time.
pub(super) fn bounds_of(
    id: impl Into<ElementId>,
    window: &mut Window,
    cx: &mut App,
) -> (Bounds<Pixels>, impl Fn(Bounds<Pixels>, &mut Window, &mut App) + 'static) {
    let kept = window.use_keyed_state((id.into(), "at"), cx, |_, _| Bounds::<Pixels>::default());
    let now = *kept.read(cx);
    let keep = move |to: Bounds<Pixels>, window: &mut Window, cx: &mut App| {
        let resized = kept.update(cx, |b, _| {
            let resized = b.size != to.size;
            *b = to;
            resized
        });
        if resized {
            let kept = kept.clone();
            window.on_next_frame(move |_, cx| kept.update(cx, |_, cx| cx.notify()));
        }
    };
    (now, keep)
}
/// A hand on something: where it took hold, where it is now and how fast it goes.
#[derive(Clone, Copy, Debug)]
pub(super) struct Grip {
    pub from: Point<Pixels>,
    pub at: Point<Pixels>,
    /// Pixels a second.
    pub speed: (f32, f32),
    /// It went more than a few pixels, so it is not a press.
    pub moved: bool,
    pub since: Instant,
    last: Instant,
}
impl Grip {
    pub fn by(&self) -> (f32, f32) {
        (f32::from(self.at.x - self.from.x), f32::from(self.at.y - self.from.y))
    }
}
#[derive(Default)]
pub(super) struct Hand {
    pub grip: Option<Grip>,
    /// What was taken, for a part with more than one thing to take.
    pub what: usize,
}
pub(super) fn hand_of(id: impl Into<ElementId>, window: &mut Window, cx: &mut App) -> Entity<Hand> {
    window.use_keyed_state((id.into(), "grip"), cx, |_, _| Hand::default())
}
type Let = Rc<dyn Fn(usize, &Grip, &mut Window, &mut App)>;
/// Takes hold of `what` when the button goes down on `el`.
pub(super) fn take<E: InteractiveElement>(el: E, hand: &Entity<Hand>, what: usize) -> E {
    let hand = hand.clone();
    el.on_mouse_down(MouseButton::Left, move |e, _, cx| {
        let now = cx.background_executor().now();
        let at = e.position;
        hand.update(cx, |h, cx| {
            h.what = what;
            h.grip = Some(Grip { from: at, at, speed: (0., 0.), moved: false, since: now, last: now });
            cx.notify();
        })
    })
}
/// An element of no size that follows the pointer while something is held, wherever it goes, and says when it is let go.
/// Put it anywhere in the part.
pub(super) fn follow(hand: &Entity<Hand>, up: impl Fn(usize, &Grip, &mut Window, &mut App) + 'static) -> AnyElement {
    let hand = hand.clone();
    let up: Let = Rc::new(up);
    canvas(
        |_, _, _| {},
        move |_, _, window, _| {
            let moving = hand.clone();
            window.on_mouse_event(move |e: &MouseMoveEvent, phase, _, cx| {
                if phase != DispatchPhase::Capture || moving.read(cx).grip.is_none() {
                    return;
                }
                let now = cx.background_executor().now();
                let to = e.position;
                moving.update(cx, |h, cx| {
                    let Some(g) = &mut h.grip else { return };
                    let time = now.saturating_duration_since(g.last).as_secs_f32().max(0.008);
                    let step = (f32::from(to.x - g.at.x) / time, f32::from(to.y - g.at.y) / time);
                    g.speed = (g.speed.0 * 0.4 + step.0 * 0.6, g.speed.1 * 0.4 + step.1 * 0.6);
                    (g.at, g.last) = (to, now);
                    let (x, y) = g.by();
                    g.moved |= x.hypot(y) > 6.;
                    cx.notify();
                })
            });
            let letting = hand.clone();
            let up = up.clone();
            window.on_mouse_event(move |_: &MouseUpEvent, phase, window, cx| {
                if phase != DispatchPhase::Capture || letting.read(cx).grip.is_none() {
                    return;
                }
                let now = cx.background_executor().now();
                let (what, mut grip) = letting.update(cx, |h, cx| {
                    cx.notify();
                    (h.what, h.grip.take())
                });
                if let Some(grip) = &mut grip {
                    // A hand that stood still before it let go throws nothing.
                    if now.saturating_duration_since(grip.last).as_secs_f32() > 0.12 {
                        grip.speed = (0., 0.);
                    }
                    up(what, grip, window, cx)
                }
            });
        },
    )
    .absolute()
    .size(px(0.))
    .into_any_element()
}
/// A card of `wide` for the ratio.
pub(super) fn card_size(wide: f32, ratio: f32) -> Size<Pixels> {
    size(px(wide), px((wide / ratio).round()))
}

#[cfg(test)]
mod tests {
    use super::askew;
    #[test]
    fn a_card_always_lies_the_same_way() {
        assert_eq!(askew("moon", 1), askew("moon", 1));
        assert!(["moon", "lemon", "whale"].iter().all(|w| askew(w, 0).abs() <= 1.));
    }
}
