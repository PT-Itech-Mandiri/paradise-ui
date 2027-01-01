use super::show_kit::bounds_of;
use crate::colour::mix;
use crate::draw::{drawing, rounded};
use crate::motion::spring;
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Hsla, Pixels, Role, SharedString, Size, Window, div, px, size};
use gpui_base::ElementExt as _;

/// A card with weight: under the mouse its layers move as far as they are deep, its shadow goes the other way, and a foil
/// shows its colours only while it is turned.
#[derive(IntoElement)]
pub struct TiltCard {
    id: ElementId,
    label: SharedString,
    size: Size<Pixels>,
    max: f32,
    radius: f32,
    foil: bool,
    ground: Option<Hsla>,
    layers: Vec<(f32, AnyElement)>,
}
impl TiltCard {
    /// `label` is read aloud.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            size: size(px(224.), px(314.)),
            max: 11.,
            radius: 18.,
            foil: false,
            ground: None,
            layers: vec![],
        }
    }
    pub fn size(mut self, wide: Pixels, high: Pixels) -> Self {
        self.size = size(wide, high);
        self
    }
    /// How far it turns at most, in degrees.
    pub fn max(mut self, max: f32) -> Self {
        self.max = max;
        self
    }
    pub fn radius(mut self, radius: f32) -> Self {
        self.radius = radius;
        self
    }
    /// A quiet film of colour that only shows while the card is turned.
    pub fn foil(mut self, foil: bool) -> Self {
        self.foil = foil;
        self
    }
    /// The colour of the card itself, under its layers.
    pub fn ground(mut self, ground: Hsla) -> Self {
        self.ground = Some(ground);
        self
    }
    /// What lies `depth` deep, over the card before it: the higher the number, the more it moves. Below 0 it moves against.
    /// It fills the card; place what is smaller inside it yourself.
    pub fn layer(mut self, depth: f32, layer: impl IntoElement) -> Self {
        self.layers.push((depth, layer.into_any_element()));
        self
    }
}
/// The part of a polygon on the side of the line `a·x + y·b >= c`.
fn clip(shape: &[(f32, f32)], (a, b): (f32, f32), c: f32) -> Vec<(f32, f32)> {
    let side = |p: (f32, f32)| a * p.0 + b * p.1 - c;
    let mut out = vec![];
    for (i, &p) in shape.iter().enumerate() {
        let q = shape[(i + 1) % shape.len()];
        let (sp, sq) = (side(p), side(q));
        if sp >= 0. {
            out.push(p);
        }
        if (sp >= 0.) != (sq >= 0.) {
            let at = sp / (sp - sq);
            out.push((p.0 + (q.0 - p.0) * at, p.1 + (q.1 - p.1) * at));
        }
    }
    out
}
/// The stripes of the foil, which slide as the card turns.
pub(super) fn foil(x: f32, y: f32, radius: f32) -> impl IntoElement {
    const COLOURS: [u32; 6] = [0xf6b9c6, 0xf8dca4, 0xe6efab, 0xa9e0c4, 0xa4cdee, 0xc4b5ef];
    let strength = x.hypot(y).min(1.) * 0.3;
    drawing(move |pen| {
        if strength < 0.005 {
            return;
        }
        let (w, h) = pen.size();
        let card = rounded(0., 0., w, h, radius);
        // The stripes run at 112 degrees, as on the web.
        let (dx, dy) = (112_f32.to_radians().sin(), -112_f32.to_radians().cos());
        let wide = (w + h) * 0.09;
        let slide = x * w * 0.24 * 1.9 * dx + y * h * 0.18 * 1.9 * dy;
        let reach = w * dx.abs() + h * dy.abs();
        let first = ((-slide) / wide).floor() as i32 - 1;
        for i in first..first + (reach / wide) as i32 + 4 {
            let from = i as f32 * wide + slide;
            let stripe = clip(&clip(&card, (dx, dy), from), (-dx, -dy), -(from + wide));
            if stripe.len() > 2 {
                let colour: Hsla = gpui::rgb(COLOURS[i.rem_euclid(6) as usize]).into();
                pen.fill(&stripe, colour.opacity(strength));
            }
        }
    })
    .absolute()
    .inset_0()
}
impl RenderOnce for TiltCard {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let (at, keep) = bounds_of(self.id.clone(), window, cx);
        let toward = window.use_keyed_state((self.id.clone(), "toward"), cx, |_, _| (0_f32, 0_f32, false));
        let (x, y, over) = if cx.reduce_motion() { (0., 0., false) } else { *toward.read(cx) };
        let x = spring((self.id.clone(), "x"), x, 320., 0.003, window, cx);
        let y = spring((self.id.clone(), "y"), y, 320., 0.003, window, cx);
        let lift = spring((self.id.clone(), "lift"), if over { 1_f32 } else { 0. }, 320., 0.003, window, cx);
        let turn = self.max.to_radians().sin();
        let (w, h) = (f32::from(self.size.width), f32::from(self.size.height));
        let radius = self.radius;
        let ground = self.ground.unwrap_or(c.card);
        let layers = self.layers.into_iter().map(move |(depth, layer)| {
            let by = depth * turn;
            div().absolute().left(px(x * by)).top(px(y * by)).size_full().child(layer)
        });
        let follow = toward.clone();
        let leave = toward;
        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label)
            .relative()
            .flex_none()
            .w(px(w))
            .h(px(h))
            .on_prepaint(keep)
            .on_mouse_move(move |e, _, cx| {
                let part = |p: Pixels, from: Pixels, long: Pixels| {
                    (f32::from(p - from) / f32::from(long).max(1.) * 2. - 1.).clamp(-1., 1.)
                };
                let to = (
                    part(e.position.x, at.left(), at.size.width),
                    part(e.position.y, at.top(), at.size.height),
                    true,
                );
                follow.update(cx, |p, cx| {
                    *p = to;
                    cx.notify();
                })
            })
            .on_hover(move |over, _, cx| {
                if !*over {
                    leave.update(cx, |p, cx| {
                        *p = (0., 0., false);
                        cx.notify();
                    })
                }
            })
            .child(
                div()
                    .absolute()
                    .left(px(w * 0.03 - x * 11.))
                    .top(px(h * 0.03 + 6. - y * 9. + lift * 8.))
                    .w(px(w * 0.94))
                    .h(px(h * 0.94))
                    .rounded(px(radius))
                    .shadow(vec![crate::colour::shadow(
                        0.,
                        10.,
                        26.,
                        4.,
                        gpui::Hsla::from(gpui::rgb(0x18101e)).opacity(0.15 + lift * 0.15),
                        false,
                    )]),
            )
            .child(
                div()
                    .absolute()
                    .left(px(x * 3.2))
                    .top(px(y * 3.2 + 1.5))
                    .size_full()
                    .rounded(px(radius))
                    .bg(mix(c.card, gpui::rgb(0x3a2c22).into(), 0.38)),
            )
            .child(
                div()
                    .relative()
                    .size_full()
                    .overflow_hidden()
                    .rounded(px(radius))
                    .bg(ground)
                    .text_color(c.card_foreground)
                    .children(layers)
                    .when(self.foil, |d| d.child(foil(x, y, radius))),
            )
    }
}

#[cfg(test)]
mod tests {
    use super::clip;
    #[test]
    fn a_square_cut_in_half() {
        let half = clip(&[(0., 0.), (2., 0.), (2., 2.), (0., 2.)], (1., 0.), 1.);
        assert_eq!(half, [(1., 0.), (2., 0.), (2., 2.), (1., 2.)]);
    }
}
