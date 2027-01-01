//! What the keys, switches and levers of the second batch are made of: matte plastic in a painted colour, what holds it,
//! the hand that presses it and the finger that drags it.

use crate::Theme;
use crate::colour::{hex, mix, shadow};
use crate::draw::drawing;
use crate::icon::Icon;
use gpui::prelude::*;
use gpui::{App, BoxShadow, ElementId, Empty, Hsla, MouseButton, Pixels, Point, Window, black, div, px, white};
use gpui_base::transition;
use std::rc::Rc;
use std::time::{Duration, Instant};

/// The paint of a cap.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum CapTone {
    #[default]
    Red,
    Navy,
    Teal,
    Yellow,
    Cream,
    Ink,
}
/// The colours of one cap: its top, the words on it, the light edge, the lower half, its side and the foot of the side.
#[derive(Clone, Copy)]
pub(super) struct Paint {
    pub cap: Hsla,
    pub on: Hsla,
    pub rim: Hsla,
    pub dim: Hsla,
    pub wall: Hsla,
    pub foot: Hsla,
}
impl CapTone {
    pub(super) fn paint(self, t: &Theme) -> Paint {
        let c = &t.colours;
        let (cap, on) = match self {
            Self::Red => (hex(0xd2181f), white()),
            Self::Navy => (hex(0x2a4f84), white()),
            Self::Teal => (hex(0x1f7672), white()),
            Self::Yellow => (hex(0xf0be00), hex(0x15181e)),
            Self::Cream if t.dark => (mix(c.foreground, c.background, 0.16), hex(0x15181e)),
            Self::Cream => (mix(c.background, c.foreground, 0.07), hex(0x15181e)),
            Self::Ink => (hex(if t.dark { 0x4d515b } else { 0x3a3d44 }), white()),
        };
        Paint {
            cap,
            on,
            rim: mix(cap, white(), 0.1),
            dim: mix(cap, black(), 0.08),
            wall: mix(cap, black(), 0.3),
            foot: mix(cap, black(), 0.46),
        }
    }
}
/// What holds the caps, from the colours of the page, so it is warm on a warm one and cool on a cool one.
pub(super) struct Housing {
    pub body: Hsla,
    pub body_dim: Hsla,
    pub tray: Hsla,
    pub slot: Hsla,
    pub on_slot: Hsla,
    pub line: Hsla,
}
pub(super) fn housing(t: &Theme) -> Housing {
    let (back, fore) = (t.colours.background, t.colours.foreground);
    let line = mix(fore, back, 0.45);
    if t.dark {
        Housing {
            body: mix(back, fore, 0.18),
            body_dim: mix(back, black(), 0.28),
            tray: mix(back, black(), 0.3),
            slot: mix(back, black(), 0.6),
            on_slot: mix(fore, back, 0.14),
            line,
        }
    } else {
        Housing {
            body: mix(back, fore, 0.13),
            body_dim: mix(back, fore, 0.24),
            tray: mix(back, fore, 0.22),
            slot: mix(fore, back, 0.16),
            on_slot: mix(back, fore, 0.08),
            line,
        }
    }
}
/// The shadow inside a deep slot.
pub(super) fn slot_shadow() -> Vec<BoxShadow> {
    vec![shadow(0., 2., 3., 0., black().opacity(0.5), true)]
}
/// The shadows of the plate a machine is mounted on.
pub(super) fn plate_shadow(t: &Theme, h: &Housing) -> Vec<BoxShadow> {
    let (near, far) = if t.dark { (0.5, 0.4) } else { (0.18, 0.12) };
    vec![
        shadow(0., -2., 0., 0., h.body_dim, true),
        shadow(0., 1., 2., 0., black().opacity(near), false),
        shadow(0., 4., 10., 0., black().opacity(far), false),
    ]
}
/// The soft shadow a cap throws on the page.
pub(super) fn ground_shadow(t: &Theme, strength: f32) -> Vec<BoxShadow> {
    let (blur, alpha) = if t.dark { (10., 0.65) } else { (9., 0.3) };
    vec![shadow(0., 5., blur, 0., black().opacity(alpha * strength), false)]
}
/// The top of a cap with the side under it, `depth` high.
pub(super) fn cap_shadow(p: &Paint, depth: f32) -> Vec<BoxShadow> {
    vec![
        shadow(0., 1., 0., 0., p.rim, true),
        shadow(0., -1., 0., 0., p.dim, true),
        shadow(0., depth, 0., 0., p.wall, false),
    ]
}
/// A corner that follows the style of the page, within what a moulded part can have.
pub(super) fn round(t: &Theme, times: f32, least: f32, most: f32) -> Pixels {
    px((f32::from(t.shape.r_control) * times).clamp(least, most))
}
/// One of the icons this batch brought along.
macro_rules! own_icon {
    ($name:literal) => {
        crate::icon::Icon::svg(include_bytes!(concat!("../../assets/icons/", $name, ".svg")))
    };
}
pub(super) use own_icon;

/// A handwheel, turned by a part of a full round.
pub(super) fn wheel(size: Pixels, colour: Hsla, turned: f32) -> Icon {
    own_icon!("handwheel").size(size).colour(colour).turned(turned)
}
/// A tick that is drawn from left to right when `on` and wiped away when not.
pub(super) fn tick<I: Into<ElementId>>(id: I, on: bool, size: f32, colour: Hsla, t: &Theme, window: &mut Window, cx: &mut App) -> impl IntoElement + use<I> {
    let how = if on { t.boxed() } else { t.fast() };
    let at = transition((id.into(), "tick"), if on { 1_f32 } else { 0. }, how, window, cx);
    drawing(move |pen| {
        const POINTS: [(f32, f32); 3] = [(4.5, 12.8), (9.4, 17.7), (19.8, 6.6)];
        let edge = POINTS[0].0 + (POINTS[2].0 - POINTS[0].0) * at.clamp(0., 1.);
        let k = size / 24.;
        let mut line = vec![(POINTS[0].0 * k, POINTS[0].1 * k)];
        for two in POINTS.windows(2) {
            let ((ax, ay), (bx, by)) = (two[0], two[1]);
            if edge <= ax {
                break;
            }
            let x = edge.min(bx);
            line.push((x * k, (ay + (by - ay) * (x - ax) / (bx - ax)) * k));
        }
        if at > 0.01 {
            pen.line(&line, 3.4 * k, colour);
        }
    })
    .flex_none()
    .size(px(size))
}

#[derive(Default)]
struct Hand {
    down: bool,
    since: Option<Instant>,
}
/// A key under a finger, the mouse or the space bar. A short tap still goes all the way down.
pub(super) struct Press {
    /// Held down now, or a moment ago.
    pub down: bool,
    /// The finger or the key itself.
    pub held: bool,
    hand: gpui::Entity<Hand>,
}
/// The shortest time a tapped cap stays down.
const SHORTEST: Duration = Duration::from_millis(80);
impl Press {
    pub fn of(id: &ElementId, window: &mut Window, cx: &mut App) -> Self {
        let hand = window.use_keyed_state((id.clone(), "press"), cx, |_, _| Hand::default());
        let now = cx.background_executor().now();
        let (held, since) = {
            let h = hand.read(cx);
            (h.down, h.since)
        };
        let down = held || since.is_some_and(|s| now.saturating_duration_since(s) < SHORTEST);
        if down && !held {
            window.request_animation_frame();
        }
        Self { down, held, hand }
    }
    /// Where a cap is: 0 up, `rest` while it is caught, 1 down. On its spring.
    pub fn at(&self, id: &ElementId, rest: f32, window: &mut Window, cx: &mut App) -> f32 {
        let (to, stiffness) = if self.down { (1., 1400.) } else { (rest, 620.) };
        crate::motion::spring((id.clone(), "cap"), to, stiffness, 0.005, window, cx)
    }
    pub fn wire<E: StatefulInteractiveElement>(&self, el: E, live: bool) -> E {
        if !live {
            return el;
        }
        let set = |down: bool| {
            let hand = self.hand.clone();
            move |cx: &mut App| {
                let now = cx.background_executor().now();
                hand.update(cx, |h, cx| {
                    if h.down != down {
                        h.down = down;
                        if down {
                            h.since = Some(now);
                        }
                        cx.notify();
                    }
                })
            }
        };
        let (press, up, out, leave) = (set(true), set(false), set(false), set(false));
        let (key, key_up) = (set(true), set(false));
        el.on_mouse_down(MouseButton::Left, move |_, _, cx| press(cx))
            .on_mouse_up(MouseButton::Left, move |_, _, cx| up(cx))
            .on_mouse_up_out(MouseButton::Left, move |_, _, cx| out(cx))
            .on_hover(move |over, _, cx| {
                if !over {
                    leave(cx)
                }
            })
            .on_key_down(move |e, _, cx| {
                if matches!(e.keystroke.key.as_str(), "space" | "enter") && !e.is_held {
                    key(cx)
                }
            })
            .on_key_up(move |e, _, cx| {
                if matches!(e.keystroke.key.as_str(), "space" | "enter") {
                    key_up(cx)
                }
            })
    }
}

/// How far a finger has taken something since it went down, and how fast it goes.
#[derive(Clone, Copy, Debug, Default)]
pub(super) struct Hauled {
    pub from: Point<Pixels>,
    pub dx: f32,
    pub dy: f32,
    /// Points a second.
    pub vx: f32,
    pub vy: f32,
    /// It went further than a press does.
    pub moved: bool,
}
#[derive(Clone, Copy, PartialEq)]
pub(super) enum Haul {
    Start,
    Move,
    End,
}
#[derive(Default)]
struct Grip {
    held: Option<Hauled>,
    last: Option<(Point<Pixels>, Instant)>,
}
struct Carried(ElementId);
/// Lets a part be dragged. `then` hears of the press, of every move and of the letting go.
pub(super) fn haul<E: StatefulInteractiveElement>(
    el: E,
    id: &ElementId,
    live: bool,
    window: &mut Window,
    cx: &mut App,
    then: impl Fn(Haul, Hauled, &mut Window, &mut App) + 'static,
) -> E {
    let grip = window.use_keyed_state((id.clone(), "grip"), cx, |_, _| Grip::default());
    if !live {
        return el;
    }
    let then = Rc::new(then);
    let end = {
        let (grip, then) = (grip.clone(), then.clone());
        Rc::new(move |window: &mut Window, cx: &mut App| {
            if let Some(held) = grip.update(cx, |g, _| g.held.take()) {
                then(Haul::End, held, window, cx)
            }
        })
    };
    let (press, start) = (grip.clone(), then.clone());
    let (pull, moving) = (grip, then);
    let (key, up, out) = (id.clone(), end.clone(), end);
    el.on_mouse_down(MouseButton::Left, move |e, window, cx| {
        let now = cx.background_executor().now();
        let held = Hauled { from: e.position, ..Hauled::default() };
        press.update(cx, |g, _| (g.held, g.last) = (Some(held), Some((e.position, now))));
        start(Haul::Start, held, window, cx)
    })
    .on_drag(Carried(id.clone()), |_, _, _, cx| cx.new(|_| Empty))
    .on_drag_move::<Carried>(move |e, window, cx| {
        if e.drag(cx).0 != key {
            return;
        }
        let (at, now) = (e.event.position, cx.background_executor().now());
        let held = pull.update(cx, |g, _| {
            let held = g.held.as_mut()?;
            held.dx = f32::from(at.x - held.from.x);
            held.dy = f32::from(at.y - held.from.y);
            if let Some((last, then)) = g.last {
                let time = now.saturating_duration_since(then).as_secs_f32().max(0.008);
                held.vx = f32::from(at.x - last.x) / time;
                held.vy = f32::from(at.y - last.y) / time;
            }
            held.moved |= held.dx.abs().max(held.dy.abs()) > 5.;
            g.last = Some((at, now));
            Some(*held)
        });
        if let Some(held) = held {
            moving(Haul::Move, held, window, cx)
        }
    })
    .on_mouse_up(MouseButton::Left, move |_, window, cx| up(window, cx))
    .on_mouse_up_out(MouseButton::Left, move |_, window, cx| out(window, cx))
}
/// A short bar of a ribbed grip, with a light line under it.
pub(super) fn rib(p: &Paint, wide: f32, high: f32) -> gpui::Div {
    div().w(px(wide)).h(px(high)).rounded_full().bg(p.wall).shadow(vec![shadow(0., 1., 0., 0., p.rim, false)])
}
