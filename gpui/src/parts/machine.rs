//! What the machines are made of: dials, drums, breakers and locks. Matte paint, the side of a cap in a darker tone of
//! its own colour, and the slot it moves in. The colours come from the look, as on the web.
use crate::colour::{hex, mix, shadow};
use crate::draw::{Pen, arc_points};
use crate::feel::Feel;
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{
    App, Div, ElementId, Entity, Hsla, MouseButton, Pixels, Point, SharedString, Stateful, Window, black, div, px,
    white,
};
use gpui_base::ElementExt as _;
use std::rc::Rc;
use std::time::Instant;

/// The paint of a cap: a machine part, the same colour in light and in dark.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Enamel {
    #[default]
    Red,
    Navy,
    Teal,
    Yellow,
    Cream,
    Ink,
}
/// A paint and what is made from it.
#[derive(Clone, Copy)]
pub(super) struct Paint {
    pub cap: Hsla,
    /// What stands on the cap.
    pub on: Hsla,
    pub rim: Hsla,
    pub dim: Hsla,
    /// The side of the cap, and the foot of the side.
    pub wall: Hsla,
    pub foot: Hsla,
}
pub(super) fn paint(tone: Enamel, t: &Theme) -> Paint {
    let (bg, fg) = (t.colours.background, t.colours.foreground);
    let dark = hex(0x15181E);
    let (cap, on) = match tone {
        Enamel::Red => (hex(0xD2181F), white()),
        Enamel::Navy => (hex(0x2A4F84), white()),
        Enamel::Teal => (hex(0x1F7672), white()),
        Enamel::Yellow => (hex(0xF0BE00), dark),
        Enamel::Cream => (if t.dark { mix(fg, bg, 0.16) } else { mix(bg, fg, 0.07) }, dark),
        Enamel::Ink => (hex(if t.dark { 0x4D515B } else { 0x3A3D44 }), white()),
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
/// What holds the caps, from the colours of the look.
#[derive(Clone, Copy)]
pub(super) struct Housing {
    pub body: Hsla,
    pub body_dim: Hsla,
    pub tray: Hsla,
    pub slot: Hsla,
    pub on_slot: Hsla,
    pub line: Hsla,
}
pub(super) fn housing(t: &Theme) -> Housing {
    let (bg, fg) = (t.colours.background, t.colours.foreground);
    let line = mix(bg, fg, 0.55);
    if t.dark {
        Housing {
            body: mix(bg, fg, 0.18),
            body_dim: mix(bg, black(), 0.28),
            tray: mix(bg, black(), 0.3),
            slot: mix(bg, black(), 0.6),
            on_slot: mix(bg, fg, 0.86),
            line,
        }
    } else {
        Housing {
            body: mix(bg, fg, 0.13),
            body_dim: mix(bg, fg, 0.24),
            tray: mix(bg, fg, 0.22),
            slot: mix(bg, fg, 0.84),
            on_slot: mix(bg, fg, 0.08),
            line,
        }
    }
}
/// A deep slot something moves in.
pub(super) fn slot(h: &Housing) -> Div {
    div().bg(h.slot).shadow(vec![shadow(0., 2., 3., 0., black().opacity(0.5), true)])
}
/// The plate a machine is mounted on.
pub(super) fn plate(h: &Housing, t: &Theme) -> Div {
    let soft = if t.dark { (0.5, 12., 0.4) } else { (0.18, 10., 0.12) };
    div().bg(h.body).text_color(t.colours.foreground).shadow(vec![
        shadow(0., -2., 0., 0., h.body_dim, true),
        shadow(0., 1., 2., 0., black().opacity(soft.0), false),
        shadow(0., 4., soft.1, 0., black().opacity(soft.2), false),
    ])
}
/// The corner of a moulded part: it follows the style, within what such a part can have.
pub(super) fn moulded(t: &Theme, times: f32, least: f32, most: f32) -> Pixels {
    (t.shape.r_control * times).min(px(most)).max(px(least))
}
/// A small square key that goes down under the hand, as high as `size`.
pub(super) fn key(
    id: ElementId,
    label: impl Into<SharedString>,
    tone: Enamel,
    size: Pixels,
    disabled: bool,
    t: &Theme,
    window: &mut Window,
    cx: &mut App,
) -> Stateful<Div> {
    let p = paint(tone, t);
    let feel = Feel::of(&id, !disabled, t, window, cx);
    let (focus, ringed) = focus_of(&id, window, cx);
    let corner = moulded(t, 1.1, 5., 13.);
    let depth = 5. - 4. * feel.press;
    let one = div()
        .id(id)
        .role(gpui::Role::Button)
        .aria_label(label.into())
        .relative()
        .top(px(4. * feel.press))
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .size(size)
        .rounded(corner)
        .bg(p.cap)
        .text_color(p.on)
        .shadow(vec![shadow(0., 1., 0., 0., p.rim, true), shadow(0., depth, 0., 0., p.wall, false)])
        .when(disabled, |d| d.opacity(0.45).cursor_not_allowed())
        .when(!disabled, |d| d.cursor_pointer().track_focus(&focus.tab_stop(true)))
        .when(ringed, |d| d.child(ring(t, corner, px(3.))));
    feel.wire(one)
}

/// What is dragged, so two of them do not move each other.
#[derive(Clone)]
struct Held(ElementId);
/// Where a part is on the screen and what the hand is doing with it.
#[derive(Default)]
pub(super) struct Grip {
    pub bounds: gpui::Bounds<Pixels>,
    from: Point<Pixels>,
    pub held: bool,
    pub moved: bool,
    /// For the part: where it was when it was taken.
    pub start: f32,
    /// For the part: where the hand has brought it, and how fast.
    pub value: f32,
    pub speed: f32,
    /// For the part: which of its pieces is held.
    pub index: usize,
    /// For the part: the last place of the hand in its own measure, and when.
    pub last: f32,
    pub at: Option<Instant>,
}
#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum Phase {
    Down,
    Move,
    Up,
}
/// The hand on a part: `x` and `y` from its middle, `dx` and `dy` since it was pressed, in pixels.
#[derive(Clone, Copy)]
pub(super) struct Pull {
    pub phase: Phase,
    pub x: f32,
    pub y: f32,
    pub dx: f32,
    pub dy: f32,
    pub wide: f32,
}
pub(super) fn grip_of(id: &ElementId, window: &mut Window, cx: &mut App) -> Entity<Grip> {
    window.use_keyed_state((id.clone(), "grip"), cx, |_, _| Grip::default())
}
/// Lets a part be taken hold of and pulled: `then` hears of the press, of every movement and of letting go.
pub(super) fn gripped<E: StatefulInteractiveElement + ParentElement>(
    el: E,
    id: &ElementId,
    grip: &Entity<Grip>,
    then: impl Fn(Pull, &mut Window, &mut App) + 'static,
) -> E {
    let then = Rc::new(then);
    let pull = {
        let grip = grip.clone();
        Rc::new(move |phase: Phase, at: Point<Pixels>, window: &mut Window, cx: &mut App| {
            let pull = grip.update(cx, |g, cx| {
                if phase == Phase::Down {
                    (g.from, g.held, g.moved, g.speed, g.at) = (at, true, false, 0., None);
                } else if !g.held {
                    return None;
                }
                let (dx, dy) = (f32::from(at.x - g.from.x), f32::from(at.y - g.from.y));
                if phase == Phase::Move && dx.hypot(dy) > 3. {
                    g.moved = true;
                }
                if phase == Phase::Up {
                    g.held = false;
                }
                let middle = g.bounds.center();
                cx.notify();
                Some(Pull {
                    phase,
                    x: f32::from(at.x - middle.x),
                    y: f32::from(at.y - middle.y),
                    dx,
                    dy,
                    wide: f32::from(g.bounds.size.width),
                })
            });
            if let Some(pull) = pull {
                then(pull, window, cx)
            }
        })
    };
    let measure = grip.clone();
    let (down, drag, up, out) = (pull.clone(), pull.clone(), pull.clone(), pull);
    let key = id.clone();
    el.on_prepaint(move |b, _, cx| measure.update(cx, |g, _| g.bounds = b))
        .on_mouse_down(MouseButton::Left, move |e, window, cx| down(Phase::Down, e.position, window, cx))
        .on_drag(Held(key.clone()), |_, _, _, cx| cx.new(|_| gpui::Empty))
        .on_drag_move::<Held>(move |e, window, cx| {
            if e.drag(cx).0 == key {
                drag(Phase::Move, e.event.position, window, cx)
            }
        })
        .on_mouse_up(MouseButton::Left, move |e, window, cx| up(Phase::Up, e.position, window, cx))
        .on_mouse_up_out(MouseButton::Left, move |e, window, cx| out(Phase::Up, e.position, window, cx))
}
/// How fast `now` changes, in its unit each second: what a loose part leans by.
pub(super) fn speed_of(id: ElementId, now: f32, window: &mut Window, cx: &mut App) -> f32 {
    let state = window.use_keyed_state((id, "speed"), cx, |_, _| (now, None::<Instant>, 0_f32));
    let clock = cx.background_executor().now();
    state.update(cx, |(was, at, speed), _| {
        let time = at.map_or(0., |at| clock.saturating_duration_since(at).as_secs_f32());
        if time > 0.001 || *was != now {
            *speed = if time > 0.001 { (now - *was) / time.max(0.008) } else { 0. };
            (*was, *at) = (now, Some(clock));
        }
        *speed
    })
}
/// Words in the middle of a point of a drawing, `wide` across.
pub(super) fn spot(x: f32, y: f32, wide: f32) -> Div {
    div().absolute().left(px(x - wide / 2.)).top(px(y - 10.)).w(px(wide)).h(px(20.)).flex().items_center().justify_center()
}
/// A ring or a part of one, filled, from `inner` to `outer`. Angles as in [`crate::draw`].
pub(super) fn band(centre: (f32, f32), inner: f32, outer: f32, from: f32, to: f32) -> Vec<(f32, f32)> {
    let mut all = arc_points(centre, outer, from, to);
    all.extend(arc_points(centre, inner, to, from));
    all
}
/// The shade on the upper edge of a round well: the top half of the circle over a flatter curve back.
pub(super) fn shade(pen: &mut Pen, centre: (f32, f32), radius: f32, flat: f32, colour: Hsla) {
    let mut all = arc_points(centre, radius, -90., 90.);
    all.extend((0..=24).map(|i| {
        let a = (90. - i as f32 * 7.5).to_radians();
        (centre.0 + radius * a.sin(), centre.1 - radius * flat * a.cos())
    }));
    pen.fill(&all, colour)
}
/// An ellipse, for what lies on the ground.
pub(super) fn oval((x, y): (f32, f32), rx: f32, ry: f32) -> Vec<(f32, f32)> {
    (0..48).map(|i| (x + rx * (i as f32 * 7.5).to_radians().cos(), y + ry * (i as f32 * 7.5).to_radians().sin())).collect()
}
