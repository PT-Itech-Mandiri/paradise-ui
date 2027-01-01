use super::show_kit::{follow, hand_of, take};
use crate::colour::hex;
use crate::draw::{Pen, arc_points, drawing, turn};
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Hsla, Role, SharedString, Window, div, px};
use gpui_base::{ElementExt as _, transition};
use std::rc::Rc;
use std::time::Instant;

/// What a medal is made of.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Metal {
    #[default]
    Gold,
    Silver,
    Bronze,
}
impl Metal {
    /// The rim, the field, the line between them and the edge one sees from the side.
    fn inks(self) -> [Hsla; 4] {
        match self {
            Self::Gold => [0xDFA02B, 0xF0C04F, 0xA86F14, 0x8A5910],
            Self::Silver => [0xAEB4BC, 0xCDD2D8, 0x767E89, 0x5E6570],
            Self::Bronze => [0xB8703E, 0xD4915C, 0x81461F, 0x683818],
        }
        .map(hex)
    }
}
type Then = Rc<dyn Fn(&mut Window, &mut App)>;

/// A medal that drops on its ribbon, swings and comes to rest, and then its name comes up. Push it or pull it aside and it
/// swings again. With less movement it simply hangs there. Give it another id to see it again.
#[derive(IntoElement)]
pub struct MedalReveal {
    id: ElementId,
    name: SharedString,
    note: Option<SharedString>,
    metal: Metal,
    ribbon: Option<(Hsla, Hsla)>,
    size: f32,
    mark: Option<AnyElement>,
    on_land: Option<Then>,
}
impl MedalReveal {
    pub fn new(id: impl Into<ElementId>, name: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            name: name.into(),
            note: None,
            metal: Metal::Gold,
            ribbon: None,
            size: 148.,
            mark: None,
            on_land: None,
        }
    }
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    pub fn metal(mut self, metal: Metal) -> Self {
        self.metal = metal;
        self
    }
    /// The two colours of the ribbon.
    pub fn ribbon(mut self, one: Hsla, other: Hsla) -> Self {
        self.ribbon = Some((one, other));
        self
    }
    pub fn size(mut self, size: f32) -> Self {
        self.size = size;
        self
    }
    /// What is struck into the middle, such as a number or an [`crate::Icon`].
    pub fn mark(mut self, mark: impl IntoElement) -> Self {
        self.mark = Some(mark.into_any_element());
        self
    }
    pub fn on_land(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_land = Some(Rc::new(then));
        self
    }
}
/// The angle of the ribbon `a`, of the medal `b`, and how far it still has to fall `y`, each with its speed.
#[derive(Clone, Copy, Default)]
struct Swing {
    a: f32,
    av: f32,
    b: f32,
    bv: f32,
    y: f32,
    yv: f32,
}
const DROP: Swing = Swing { a: 0.34, av: 0., b: -0.2, bv: 0., y: -1.05, yv: 0. };
/// One step: it falls freely, and the ribbon stops it with a jerk that shakes the medal.
fn swing(mut s: Swing, time: f32, hold: Option<f32>) -> Swing {
    let n = (time / 0.004).ceil().max(1.);
    let h = time / n;
    for _ in 0..n as usize {
        s.yv += if s.y < 0. { 15. * h } else { (-900. * s.y - 60. * s.yv) * h };
        let was = s.y;
        s.y += s.yv * h;
        if was < 0. && s.y >= 0. {
            s.bv += if s.a >= 0. { s.yv * 0.6 } else { -s.yv * 0.6 };
        }
        s.av += match hold {
            None => (-26. * s.a.sin() - 1.5 * s.av) * h,
            Some(to) => (420. * (to - s.a) - 34. * s.av) * h,
        };
        s.a += s.av * h;
        s.bv += (-120. * (s.b - s.a) - 5.5 * s.bv) * h;
        s.b += s.bv * h;
    }
    s
}
fn still(s: &Swing) -> bool {
    s.a.abs() + s.b.abs() < 0.004 && s.av.abs() + s.bv.abs() < 0.02 && s.y.abs() < 0.001
}
#[derive(Default)]
struct Medal {
    now: Option<Swing>,
    seen: Option<Instant>,
    landed: bool,
}
impl RenderOnce for MedalReveal {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let size = self.size;
        let long = (size * 1.15).round();
        let medal = window.use_keyed_state((self.id.clone(), "medal"), cx, |_, _| Medal::default());
        let hand = hand_of(self.id.clone(), window, cx);
        let grip = hand.read(cx).grip;
        let calm = cx.reduce_motion();
        let now = cx.background_executor().now();
        let held = grip.filter(|g| g.moved && !calm).map(|g| (-g.by().0 / (long + size / 2.)).clamp(-1.1, 1.1));
        let (swung, landing, moving) = medal.update(cx, |m, _| {
            let mut s = m.now.unwrap_or(if calm { Swing::default() } else { DROP });
            let time = m.seen.map_or(0., |seen| now.saturating_duration_since(seen).as_secs_f32().min(0.04));
            if calm {
                s = Swing::default();
            } else {
                s = swing(s, time, held.filter(|_| s.y >= -0.01));
            }
            let landing = !m.landed && s.y >= 0.;
            m.landed |= landing;
            let rests = held.is_none() && still(&s);
            if rests {
                s = Swing::default();
            }
            m.now = Some(s);
            m.seen = (!rests).then_some(now);
            (s, landing, !rests)
        });
        if moving {
            window.request_animation_frame();
        }
        if landing && let Some(then) = &self.on_land {
            let then = then.clone();
            window.defer(cx, move |window, cx| then(window, cx));
        }
        let landed = medal.read(cx).landed;
        let up = transition((self.id.clone(), "name"), if landed { 1_f32 } else { 0. }, t.boxed(), window, cx);
        let [rim, field, line, edge] = self.metal.inks();
        let (one, other) =
            self.ribbon.unwrap_or((c.primary, crate::colour::mix(c.primary, gpui::rgb(0x1b1622).into(), 0.45)));
        let Swing { a, b, y, .. } = swung;
        let degrees = a.to_degrees();
        let fall = y * (long + size);
        let top = long - size * 0.13;
        // A point of the medal (from its own top left) on the ribbon's frame, then the ribbon's turn about the top.
        let on_band = move |p: (f32, f32)| {
            let turned = turn(p, (size / 2., 0.), degrees);
            (turned.0, turned.1 + fall)
        };
        let lean = (b - a).to_degrees();
        let on_disc = move |p: (f32, f32)| on_band(turn(p, (size / 2., top + size * 0.03), lean));
        let high = long + size * 0.94;
        let picture = drawing(move |pen| {
            let u = size / 100.;
            let band = |pen: &mut Pen, points: &[(f32, f32)], colour: Hsla| {
                let points: Vec<_> = points.iter().map(|p| on_band(((p.0 + 50.) * u, p.1 * u))).collect();
                pen.fill(&points, colour)
            };
            // Two bands that meet in the ring, the left one behind. They go on above the edge, for when it swings.
            band(pen, &[(-48.2, -62.), (-20.7, -62.), (9., 104.), (-9., 104.)], other);
            band(pen, &[(-43., -62.), (-39.4, -62.), (1.5, 104.), (-1.5, 104.)], one.opacity(0.55));
            band(pen, &[(48.2, -62.), (20.7, -62.), (-9., 104.), (9., 104.)], one);
            band(pen, &[(43., -62.), (39.4, -62.), (-1.5, 104.), (1.5, 104.)], other.opacity(0.7));
            let k = size / 112.;
            let disc = |x: f32, y: f32| on_disc((size / 2. + x * k, top + size / 2. + y * k));
            let circle = |cy: f32, r: f32| -> Vec<(f32, f32)> {
                arc_points((0., cy), r, 0., 360.).iter().map(|p| disc(p.0, p.1)).collect()
            };
            pen.outline(&circle(-48., 6.5), 3.5 * k, line);
            let teeth = |down: f32| -> Vec<(f32, f32)> {
                (0..48)
                    .map(|i| {
                        let r = if i % 2 == 1 { 49.4 } else { 46.6 };
                        let p = crate::draw::around((0., down), r, i as f32 * 7.5);
                        disc(p.0, p.1)
                    })
                    .collect()
            };
            pen.fill(&teeth(3.2), edge);
            pen.fill(&teeth(0.), rim);
            pen.fill(&circle(0., 38.5), line);
            pen.fill(&circle(0.9, 37.), field);
            for i in 0..48 {
                let p = crate::draw::around((0., 0.), 33., i as f32 * 7.5);
                pen.disc(disc(p.0, p.1), 0.7 * k, line);
            }
        })
        .absolute()
        .top_0()
        .left_0()
        .w(px(size))
        .h(px(high));
        // The mark goes along with the middle of the medal but stays upright.
        let middle = on_disc((size / 2., top + size / 2.));
        let room = size * 0.48;
        let (at, keep) = super::show_kit::bounds_of((self.id.clone(), "stage"), window, cx);
        let (kept, centre) = (medal.clone(), f32::from(at.center().x));
        let stage = take(
            div()
                .relative()
                .flex_none()
                .w(px(size))
                .h(px(high))
                .cursor_grab()
                .on_prepaint(keep),
            &hand,
            0,
        )
        .child(picture)
        .children(self.mark.map(|mark| {
            div()
                .absolute()
                .left(px(middle.0 - room / 2.))
                .top(px(middle.1 - room / 2.))
                .size(px(room))
                .flex()
                .items_center()
                .justify_center()
                .text_color(edge)
                .child(mark)
        }))
        .child(follow(&hand, move |_, g, _, cx| {
            // A press pushes it, from the side that was pressed.
            if !g.moved && !cx.reduce_motion() {
                let by = if f32::from(g.at.x) > centre { 2.4 } else { -2.4 };
                kept.update(cx, |m, cx| {
                    if let Some(s) = &mut m.now {
                        s.av += by;
                        cx.notify();
                    }
                })
            }
        }));
        let said: SharedString = match &self.note {
            Some(note) => format!("{}. {note}", self.name).into(),
            None => self.name.clone(),
        };
        div()
            .id(self.id)
            .role(Role::Figure)
            .aria_label(said)
            .flex()
            .flex_col()
            .items_center()
            .w_full()
            .overflow_hidden()
            .child(stage)
            .child(
                div()
                    .relative()
                    .mt(px(16.))
                    .top(px((1. - up) * 8.))
                    .opacity(up)
                    .flex()
                    .flex_col()
                    .items_center()
                    .gap(px(4.))
                    .child(super::base::heading(&t, self.name).text_size(px(20.)))
                    .children(self.note.map(|n| div().text_color(c.muted_foreground).text_size(m.fs_control).child(n))),
            )
    }
}

#[cfg(test)]
mod tests {
    use super::{DROP, still, swing};
    #[test]
    fn a_medal_comes_to_rest() {
        let mut s = DROP;
        for _ in 0..1000 {
            s = swing(s, 1. / 60., None);
            assert!(s.y < 0.2);
        }
        assert!(still(&s));
    }
}
