use crate::colour::{hex, shadow};
use crate::draw::{Pen, drawing, rounded, turn};
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Hsla, PathBuilder, Role, SharedString, Window, div, point, px, relative};

/// The painted pipes of the yard.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum PipeTone {
    #[default]
    Steel,
    Yellow,
    Red,
    Blue,
}
/// The colour of the enamel sign.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum SignTone {
    #[default]
    Navy,
    Red,
    Teal,
}
#[derive(Clone, Copy)]
struct Paint {
    base: Hsla,
    shade: Hsla,
    joint: Hsla,
    joint_shade: Hsla,
    nut: Hsla,
}
impl PipeTone {
    fn paint(self) -> Paint {
        let [base, shade, joint, joint_shade, nut] = match self {
            Self::Steel => [0x9AA0A8, 0x807F93, 0xA9AEB6, 0x85849A, 0x6D6A86],
            Self::Yellow => [0xEFBF0A, 0xC5931A, 0xF6CD2F, 0xCB9B1E, 0x8F7030],
            Self::Red => [0xD21A24, 0xA0153A, 0xDE2A33, 0xA71A3F, 0x6F1540],
            Self::Blue => [0x2F62B5, 0x264488, 0x3D70C2, 0x2B4C93, 0x243263],
        }
        .map(hex);
        Paint { base, shade, joint, joint_shade, nut }
    }
}
/// Half the width of the pipe, the room round it, and the radius of its bends.
const R: f32 = 13.;
const PAD: f32 = 10.;
const BEND: f32 = 44.;
/// Where the joints of a side sit: one at each bend, and more between them when the side is long.
fn joints(length: f32, every: f32) -> Vec<f32> {
    let (a, b) = (PAD + R + BEND + 9., length - PAD - R - BEND - 9.);
    if b - a < 60. {
        return if b > a { vec![(a + b) / 2.] } else { vec![] };
    }
    let parts = ((b - a) / every).round().max(1.) as usize;
    (0..=parts).map(|i| a + (b - a) * i as f32 / parts as f32).collect()
}
/// Two flanges face to face with their bolts, on a pipe that runs from left to right, or from top to bottom.
fn joint(pen: &mut Pen, x: f32, y: f32, standing: bool, p: Paint) {
    // The light comes from the upper left whichever way the pipe runs.
    let place = |points: Vec<(f32, f32)>| -> Vec<(f32, f32)> {
        points
            .into_iter()
            .map(|(px, py)| {
                let (dx, dy) = turn((px, if standing { -py } else { py }), (0., 0.), if standing { 90. } else { 0. });
                (x + dx, y + dy)
            })
            .collect()
    };
    for side in [-1., 1.] {
        for top in [-17., 10.] {
            pen.fill(&place(rounded(side * 10.5 - 2.5, top, 5., 7., 1.6)), p.nut);
        }
    }
    for left in [-8.6, 1.1] {
        pen.fill(&place(rounded(left, -20., 7.5, 40., 2.6)), p.joint);
        pen.fill(&place(vec![(left, 7.), (left + 7.5, 7.), (left + 7.5, 17.4), (left + 5.6, 19.6), (left + 1.9, 19.6), (left, 17.4)]), p.joint_shade);
    }
    pen.fill(&place(rounded(-1.1, -17., 2.2, 34., 0.)), p.nut);
}
/// The points of the run of the pipe, each with the way out of it.
fn run(w: f32, h: f32) -> Vec<((f32, f32), (f32, f32))> {
    let at = PAD + R;
    let bend = BEND.min((w - at * 2.) / 2.).min((h - at * 2.) / 2.).max(0.);
    let corners = [(w - at - bend, at + bend, 0.), (w - at - bend, h - at - bend, 90.), (at + bend, h - at - bend, 180.), (at + bend, at + bend, 270.)];
    corners
        .into_iter()
        .flat_map(|(cx, cy, from)| {
            (0..=12).map(move |i| {
                let (nx, ny) = turn((0., -1.), (0., 0.), from + i as f32 * 7.5);
                ((cx + nx * bend, cy + ny * bend), (nx, ny))
            })
        })
        .collect()
}
/// The shade on the lower right of the pipe: a band inside it that moves across as the pipe turns under the lamp.
fn shade(pen: &mut Pen, run: &[((f32, f32), (f32, f32))], colour: Hsla) {
    let origin = pen.bounds.origin;
    let mut path = PathBuilder::fill();
    for outer in [true, false] {
        for (i, ((x, y), (nx, ny))) in run.iter().enumerate() {
            let light = (nx + ny) * 9.;
            let off = (light + if outer { 5. } else { -5. }).clamp(-R, R);
            let to = origin + point(px(x + nx * off), px(y + ny * off));
            if i == 0 { path.move_to(to) } else { path.line_to(to) }
        }
        path.close();
    }
    if let Ok(path) = path.build() {
        pen.window.paint_path(path, colour);
    }
}
fn screw() -> impl IntoElement {
    drawing(|pen| {
        pen.disc((6., 6.6), 5.6, hex(0x2C1E52).opacity(0.35));
        pen.disc((6., 6.), 5., hex(0xAEB2BA));
        pen.line(&[(3.4, 8.6), (8.6, 3.4)], 1.8, hex(0x77748C));
    })
    .flex_none()
    .size(px(12.))
}
/// A panel in a frame of welded pipe. It is drawn from the size it has, so a wide one gets more joints. The title hangs on
/// the top pipe as an enamel sign, and `perch` sits on it.
#[derive(IntoElement)]
pub struct PipeFrame {
    id: ElementId,
    title: Option<SharedString>,
    tone: PipeTone,
    sign: SignTone,
    perch: Option<AnyElement>,
    children: Vec<AnyElement>,
}
impl PipeFrame {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), title: None, tone: PipeTone::Steel, sign: SignTone::Navy, perch: None, children: vec![] }
    }
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
    pub fn tone(mut self, tone: PipeTone) -> Self {
        self.tone = tone;
        self
    }
    pub fn sign(mut self, sign: SignTone) -> Self {
        self.sign = sign;
        self
    }
    /// Something that sits on the top pipe, on the right.
    pub fn perch(mut self, perch: impl IntoElement) -> Self {
        self.perch = Some(perch.into_any_element());
        self
    }
}
impl ParentElement for PipeFrame {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}
impl RenderOnce for PipeFrame {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let dark = t.dark;
        let p = self.tone.paint();
        let pipe = drawing(move |pen| {
            let (w, h) = pen.size();
            let at = PAD + R;
            let points = run(w, h);
            let along = |dx: f32, dy: f32| -> Vec<(f32, f32)> { points.iter().map(|((x, y), _)| (x + dx, y + dy)).collect() };
            let lamp = hex(0x2C1E52);
            // The plate inside, with the shade the pipe throws on it.
            let ground = hex(if dark { 0x262C38 } else { 0xFBF6EC });
            pen.rect(at, at, w - at * 2., h - at * 2., BEND, ground);
            let thrown = if dark { hex(0x000000).opacity(0.3) } else { lamp.opacity(0.12) };
            pen.outline(&along(5., 9.), R * 2., thrown);
            pen.outline(&along(2., 9.), R * 2., lamp.opacity(0.2));
            pen.outline(&along(0., 0.), R * 2., p.base);
            shade(pen, &points, p.shade);
            for x in joints(w, 420.) {
                joint(pen, x, at, false, p);
                joint(pen, x, h - at, false, p);
            }
            let upright = joints(h, 340.);
            let inner = upright.len().saturating_sub(2);
            for y in upright.into_iter().skip(1).take(inner) {
                joint(pen, at, y, true, p);
                joint(pen, w - at, y, true, p);
            }
        })
        .absolute()
        .inset_0()
        .size_full();
        let sign = self.title.clone().map(|title| {
            let (ground, deep) = match self.sign {
                SignTone::Navy => (0x22426F, 0x1A2F5A),
                SignTone::Red => (0xD2161D, 0xA51532),
                SignTone::Teal => (0x1F6F6C, 0x1C5260),
            };
            let plate = div()
                .relative()
                .flex()
                .items_center()
                .gap(px(12.))
                .h(px(44.))
                .min_w_0()
                .px(px(12.))
                .rounded(px(10.))
                .bg(hex(ground))
                .shadow(vec![shadow(0., -3., 0., 0., hex(deep), true)])
                .text_color(hex(0xFFFFFF))
                .font_family(t.fonts.heading.clone())
                .font_weight(FontWeight::EXTRA_BOLD)
                .text_size(px(18.))
                .line_height(px(22.))
                .child(screw())
                .child(div().min_w_0().truncate().pb(px(2.)).child(title))
                .child(screw());
            let behind = div()
                .absolute()
                .left(px(4.))
                .right(px(4.))
                .top(px(8.))
                .bottom(px(-5.))
                .rounded(px(10.))
                .bg(hex(0x2C1E52).opacity(0.25));
            div()
                .absolute()
                .top(px(1.))
                .left(px(101.))
                .right(px(107.))
                .flex()
                .child(div().relative().flex().min_w_0().child(behind).child(plate))
        });
        let perched = self.perch.is_some();
        div()
            .id(self.id)
            .role(Role::Region)
            .when_some(self.title, |d, title| d.aria_label(title))
            .relative()
            .w_full()
            .min_w_0()
            .when(perched, |d| d.mt(px(112.)))
            .children(self.perch.map(|perch| {
                div().absolute().right(relative(0.12)).bottom(relative(1.)).mb(px(-31.)).child(perch)
            }))
            .child(pipe)
            .children(sign)
            .child(div().relative().px(px(57.6)).pt(px(73.6)).pb(px(57.6)).children(self.children))
    }
}
#[cfg(test)]
mod tests {
    use super::joints;
    #[test]
    fn a_long_side_gets_more_joints() {
        assert!(joints(100., 420.).is_empty());
        assert_eq!(joints(200., 420.).len(), 1);
        assert_eq!(joints(520., 420.).len(), 2);
        assert_eq!(joints(1300., 420.).len(), 4);
    }
}
