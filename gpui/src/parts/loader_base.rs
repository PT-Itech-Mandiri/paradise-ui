//! What the loaders share: their size, colours and clock, and a painter for the shapes of their drawing. The drawings
//! and their keyframes are those of the web, which `shared/loaders` draws.

use crate::draw::{Pen, around, drawing};
use crate::motion::cycle;
use crate::tokens::Colours;
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, Bounds, ContentMask, ElementId, Hsla, PathBuilder, Pixels, Role, SharedString, Window, div, point, px, size};
use gpui_base::{Easing, Transition, transition};
use std::time::Duration;

/// How large a loader is. The longer ones (`LoaderBar`) are measured by their width.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub enum LoaderSize {
    Small,
    #[default]
    Medium,
    Large,
    ExtraLarge,
    /// A width of your own.
    Of(Pixels),
}
/// The colour of the words round it, or the colours of the theme.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum LoaderTone {
    #[default]
    Text,
    Theme,
}
/// A drawing and how it moves.
pub(super) struct Kind {
    /// The box of the drawing: left, top, width and height.
    pub frame: [f32; 4],
    pub wide: bool,
    /// One round, at speed 1.
    pub seconds: f32,
    /// How long the way to another value takes, in milliseconds.
    pub to_value: u64,
    pub tones: fn(&Colours) -> [Hsla; 3],
    /// `at` is how far the round is, or nothing when it stands still. `value` is from 0 to 1.
    pub paint: fn(&mut Art, Option<f32>, Option<f32>),
}
/// Something is on its way. Made by `LoaderBar::new`, `LoaderDots::new` and their like.
#[derive(IntoElement)]
pub struct Loader {
    id: ElementId,
    kind: &'static Kind,
    size: LoaderSize,
    tone: LoaderTone,
    speed: f32,
    value: Option<f32>,
    label: SharedString,
}
impl Loader {
    pub(super) fn of(id: impl Into<ElementId>, kind: &'static Kind) -> Self {
        Self {
            id: id.into(),
            kind,
            size: LoaderSize::Medium,
            tone: LoaderTone::Text,
            speed: 1.,
            value: None,
            label: "Loading".into(),
        }
    }
    pub fn size(mut self, size: LoaderSize) -> Self {
        self.size = size;
        self
    }
    pub fn tone(mut self, tone: LoaderTone) -> Self {
        self.tone = tone;
        self
    }
    /// 1 as drawn, 2 twice as fast.
    pub fn speed(mut self, speed: f32) -> Self {
        self.speed = speed.max(0.05);
        self
    }
    /// How far it is, from 0 to 1. Only `LoaderBar`, `LoaderRing` and `LoaderGauge` show it; the others go on as before.
    pub fn value(mut self, value: f32) -> Self {
        self.value = Some(value.clamp(0., 1.));
        self
    }
    /// What is read aloud. "Loading" without it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
}
impl RenderOnce for Loader {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let kind = self.kind;
        let value = self.value.filter(|_| kind.to_value > 0);
        let calm = cx.reduce_motion();
        let at = (!calm && value.is_none())
            .then(|| cycle((self.id.clone(), "round"), Duration::from_secs_f32(kind.seconds / self.speed), window, cx));
        // With less movement it stays as drawn and only breathes.
        let breath = if calm && value.is_none() {
            let round = cycle((self.id.clone(), "breath"), Duration::from_secs(3), window, cx);
            keys(&[(0., 1., Ease::InOut), (50., 0.55, Ease::InOut), (100., 1., Ease::Linear)], round)
        } else {
            1.
        };
        let far = value.map(|to| {
            let how = Transition::new(Duration::from_millis(kind.to_value));
            let how = match Easing::cubic_bezier(0.22, 1., 0.36, 1.) {
                Ok(ease) => how.easing(ease),
                Err(_) => how,
            };
            transition((self.id.clone(), "far"), to, how, window, cx).clamp(0., 1.)
        });
        let wide = match (self.size, kind.wide) {
            (LoaderSize::Of(wide), _) => wide,
            (LoaderSize::Small, false) => px(18.),
            (LoaderSize::Medium, false) => px(32.),
            (LoaderSize::Large, false) => px(56.),
            (LoaderSize::ExtraLarge, false) => px(96.),
            (LoaderSize::Small, true) => px(56.),
            (LoaderSize::Medium, true) => px(112.),
            (LoaderSize::Large, true) => px(160.),
            (LoaderSize::ExtraLarge, true) => px(240.),
        };
        let high = wide * (kind.frame[3] / kind.frame[2]);
        let themed = (self.tone == LoaderTone::Theme).then(|| (kind.tones)(&t.colours));
        let paint = kind.paint;
        let art = drawing(move |pen| {
            let text = pen.window.text_style().color;
            let mut art = Art::new(pen, kind.frame, themed.unwrap_or([text; 3]), breath);
            paint(&mut art, at, far);
        })
        .size_full();
        div()
            .id(self.id)
            .map(|d| match value {
                Some(value) => d
                    .role(Role::ProgressIndicator)
                    .aria_numeric_value((value * 100.).round() as f64)
                    .aria_min_numeric_value(0.)
                    .aria_max_numeric_value(100.),
                None => d.role(Role::Status),
            })
            .aria_label(self.label)
            .flex_none()
            .w(wide)
            .h(high)
            .child(art)
    }
}

/// How one keyframe goes to the next.
#[derive(Clone, Copy)]
pub(super) enum Ease {
    Linear,
    /// `cubic-bezier(.65,0,.35,1)`.
    InOut,
    /// `cubic-bezier(.22,1,.36,1)`.
    Out,
    /// `cubic-bezier(.5,0,.75,0)`.
    In,
}
impl Ease {
    fn at(self, t: f32) -> f32 {
        let [x1, y1, x2, y2] = match self {
            Self::Linear => return t,
            Self::InOut => [0.65, 0., 0.35, 1.],
            Self::Out => [0.22, 1., 0.36, 1.],
            Self::In => [0.5, 0., 0.75, 0.],
        };
        let bez = |a: f32, b: f32, u: f32| 3. * a * u * (1. - u) * (1. - u) + 3. * b * u * u * (1. - u) + u * u * u;
        let (mut low, mut high) = (0_f32, 1_f32);
        for _ in 0..24 {
            let mid = (low + high) / 2.;
            if bez(x1, x2, mid) < t { low = mid } else { high = mid }
        }
        bez(y1, y2, (low + high) / 2.)
    }
}
/// Keyframes of CSS: the percent of the round, the value there, and how it goes on from there.
pub(super) fn keys(frames: &[(f32, f32, Ease)], at: f32) -> f32 {
    let at = at * 100.;
    for pair in frames.windows(2) {
        let (from, to) = (pair[0], pair[1]);
        if at <= to.0 {
            let part = ((at - from.0) / (to.0 - from.0).max(1e-6)).clamp(0., 1.);
            return from.1 + (to.1 - from.1) * from.2.at(part);
        }
    }
    frames.last().map_or(0., |one| one.1)
}

/// A turn, a shift or a stretch, as `transform` of SVG.
#[derive(Clone, Copy)]
pub(super) enum Move {
    Shift(f32, f32),
    Turn(f32),
    Stretch(f32, f32),
}
#[derive(Clone, Copy)]
struct Affine([f32; 6]);
impl Affine {
    const NONE: Self = Self([1., 0., 0., 1., 0., 0.]);
    fn apply(&self, (x, y): (f32, f32)) -> (f32, f32) {
        let [a, b, c, d, e, f] = self.0;
        (a * x + c * y + e, b * x + d * y + f)
    }
    /// This one around `inner`.
    fn with(&self, inner: Move) -> Self {
        let [a2, b2, c2, d2, e2, f2] = match inner {
            Move::Shift(x, y) => [1., 0., 0., 1., x, y],
            Move::Stretch(x, y) => [x, 0., 0., y, 0., 0.],
            Move::Turn(angle) => {
                let (sin, cos) = angle.to_radians().sin_cos();
                [cos, sin, -sin, cos, 0., 0.]
            }
        };
        let [a, b, c, d, e, f] = self.0;
        Self([
            a * a2 + c * b2,
            b * a2 + d * b2,
            a * c2 + c * d2,
            b * c2 + d * d2,
            a * e2 + c * f2 + e,
            b * e2 + d * f2 + f,
        ])
    }
}
/// The painter of one drawing. It takes the numbers of its box.
pub(super) struct Art<'a, 'b> {
    pen: &'a mut Pen<'b>,
    tones: [Hsla; 3],
    alpha: f32,
    now: Affine,
    scale: f32,
}
impl<'a, 'b> Art<'a, 'b> {
    pub fn new(pen: &'a mut Pen<'b>, frame: [f32; 4], tones: [Hsla; 3], alpha: f32) -> Self {
        let (wide, _) = pen.size();
        let scale = wide / frame[2];
        let now = Affine::NONE.with(Move::Stretch(scale, scale)).with(Move::Shift(-frame[0], -frame[1]));
        Self { pen, tones, alpha, now, scale }
    }
    fn colour(&self, tone: usize) -> Hsla {
        self.tones[tone].opacity(self.alpha)
    }
    /// What `draw` paints is moved, each move inside the one before it.
    pub fn moved(&mut self, moves: &[Move], draw: impl FnOnce(&mut Self)) {
        let was = self.now;
        for one in moves {
            self.now = self.now.with(*one);
        }
        draw(self);
        self.now = was;
    }
    pub fn faded(&mut self, by: f32, draw: impl FnOnce(&mut Self)) {
        let was = self.alpha;
        self.alpha *= by.clamp(0., 1.);
        if self.alpha > 0.001 {
            draw(self);
        }
        self.alpha = was;
    }
    /// Only what is inside the rectangle is painted. It is cut along straight lines.
    pub fn clipped(&mut self, [x0, y0, x1, y1]: [f32; 4], draw: impl FnOnce(&mut Art)) {
        let (a, b) = (self.now.apply((x0, y0)), self.now.apply((x1, y1)));
        let origin = self.pen.bounds.origin + point(px(a.0.min(b.0)), px(a.1.min(b.1)));
        let bounds = Bounds::new(origin, size(px((b.0 - a.0).abs()), px((b.1 - a.1).abs())));
        let mask = ContentMask { bounds: bounds.intersect(&self.pen.window.content_mask().bounds) };
        let (frame, tones, alpha, now, scale) = (self.pen.bounds, self.tones, self.alpha, self.now, self.scale);
        self.pen.window.with_content_mask(Some(mask), |window| {
            let mut pen = Pen { bounds: frame, window };
            draw(&mut Art { pen: &mut pen, tones, alpha, now, scale });
        });
    }
    fn send(&mut self, mut path: PathBuilder, shapes: &[(Vec<(f32, f32)>, bool)], colour: Hsla) {
        let origin = self.pen.bounds.origin;
        for (points, closed) in shapes {
            let mut all = points.iter().map(|p| {
                let (x, y) = self.now.apply(*p);
                origin + point(px(x), px(y))
            });
            let Some(first) = all.next() else { continue };
            path.move_to(first);
            for one in all {
                path.line_to(one);
            }
            if *closed {
                path.close();
            }
        }
        if let Ok(path) = path.build() {
            self.pen.window.paint_path(path, colour);
        }
    }
    /// A path of SVG, filled.
    pub fn fill(&mut self, d: &str, tone: usize) {
        let shapes = trace(d);
        let colour = self.colour(tone);
        self.send(PathBuilder::fill(), &shapes, colour);
    }
    /// A line along a path of SVG.
    pub fn stroke(&mut self, d: &str, wide: f32, round: bool, tone: usize) {
        for (points, closed) in trace(d) {
            self.line(&points, closed, wide, round, tone);
        }
    }
    pub fn line(&mut self, points: &[(f32, f32)], closed: bool, wide: f32, round: bool, tone: usize) {
        let colour = self.colour(tone);
        let shapes = [(points.to_vec(), closed)];
        self.send(PathBuilder::stroke(px(wide * self.scale)), &shapes, colour);
        if round && !closed {
            for end in points.first().into_iter().chain(points.last()) {
                let dot: Vec<_> = (0..24).map(|i| around(*end, wide / 2., i as f32 * 15.)).collect();
                self.send(PathBuilder::fill(), &[(dot, true)], colour);
            }
        }
    }
}

/// The points of a path, for the commands these drawings use: M, L, H, V, C, A and Z, all absolute.
fn trace(d: &str) -> Vec<(Vec<(f32, f32)>, bool)> {
    let mut rest = d;
    let mut all: Vec<(Vec<(f32, f32)>, bool)> = vec![];
    let mut now: Vec<(f32, f32)> = vec![];
    let mut command = ' ';
    let mut at = (0_f32, 0_f32);
    loop {
        rest = rest.trim_start_matches([' ', ',', '\n']);
        let Some(next) = rest.chars().next() else { break };
        if next.is_ascii_alphabetic() {
            command = next;
            rest = &rest[1..];
            if command == 'Z' {
                if let Some(start) = now.first() {
                    at = *start;
                }
                all.push((std::mem::take(&mut now), true));
            }
            continue;
        }
        let mut one = || number(&mut rest);
        match command {
            'M' => {
                if !now.is_empty() {
                    all.push((std::mem::take(&mut now), false));
                }
                at = (one(), one());
                now.push(at);
                command = 'L';
                continue;
            }
            _ if now.is_empty() => now.push(at),
            _ => {}
        }
        match command {
            'L' => at = (one(), one()),
            'H' => at.0 = one(),
            'V' => at.1 = one(),
            'C' => {
                let (a, b, to) = ((one(), one()), (one(), one()), (one(), one()));
                for i in 1..=12 {
                    let u = i as f32 / 12.;
                    let mix = |p: f32, q: f32, r: f32, s: f32| {
                        let v = 1. - u;
                        v * v * v * p + 3. * v * v * u * q + 3. * v * u * u * r + u * u * u * s
                    };
                    now.push((mix(at.0, a.0, b.0, to.0), mix(at.1, a.1, b.1, to.1)));
                }
                at = to;
                continue;
            }
            'A' => {
                let radii = (one(), one());
                let (_turned, large, sweep) = (one(), one() != 0., one() != 0.);
                let to = (one(), one());
                arc(&mut now, at, to, radii, large, sweep);
                at = to;
                continue;
            }
            _ => break,
        }
        now.push(at);
    }
    if !now.is_empty() {
        all.push((now, false));
    }
    all
}
fn number(rest: &mut &str) -> f32 {
    *rest = rest.trim_start_matches([' ', ',', '\n']);
    let mut dot = false;
    let end = rest
        .char_indices()
        .find(|&(i, c)| {
            let sign = i == 0 && (c == '-' || c == '+');
            let point = c == '.' && !dot;
            dot |= c == '.';
            !(sign || point || c.is_ascii_digit())
        })
        .map_or(rest.len(), |(i, _)| i);
    let (one, after) = rest.split_at(end.max(1).min(rest.len()));
    *rest = after;
    one.parse().unwrap_or(0.)
}
/// An arc of an ellipse that is not turned, as SVG gives it: by its two ends.
fn arc(to_points: &mut Vec<(f32, f32)>, from: (f32, f32), to: (f32, f32), radii: (f32, f32), large: bool, sweep: bool) {
    let (mut rx, mut ry) = (radii.0.abs(), radii.1.abs());
    if rx == 0. || ry == 0. || from == to {
        to_points.push(to);
        return;
    }
    let (x, y) = ((from.0 - to.0) / 2., (from.1 - to.1) / 2.);
    let too_small = (x / rx).powi(2) + (y / ry).powi(2);
    if too_small > 1. {
        rx *= too_small.sqrt();
        ry *= too_small.sqrt();
    }
    let below = (rx * y).powi(2) + (ry * x).powi(2);
    let side = if large == sweep { -1. } else { 1. };
    let k = side * (((rx * ry).powi(2) - below).max(0.) / below.max(1e-9)).sqrt();
    let (cx, cy) = (k * rx * y / ry, -k * ry * x / rx);
    let centre = (cx + (from.0 + to.0) / 2., cy + (from.1 + to.1) / 2.);
    let angle = |p: (f32, f32)| ((p.1 - centre.1) / ry).atan2((p.0 - centre.0) / rx);
    let start = angle(from);
    let mut by = angle(to) - start;
    let full = std::f32::consts::TAU;
    if sweep && by < 0. {
        by += full;
    } else if !sweep && by > 0. {
        by -= full;
    }
    let steps = ((by.abs() / 0.1).ceil() as usize).max(1);
    for i in 1..steps {
        let a = start + by * i as f32 / steps as f32;
        to_points.push((centre.0 + rx * a.cos(), centre.1 + ry * a.sin()));
    }
    to_points.push(to);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_circle_of_two_arcs() {
        let shapes = trace("M10 0A10 10 0 0 1-10 0A10 10 0 0 1 10 0Z");
        assert_eq!(shapes.len(), 1);
        assert!(shapes[0].1);
        assert!(shapes[0].0.iter().all(|(x, y)| (x.hypot(*y) - 10.).abs() < 0.05));
        assert!(shapes[0].0.iter().any(|(_, y)| *y > 9.9) && shapes[0].0.iter().any(|(_, y)| *y < -9.9));
    }
    #[test]
    fn numbers_that_touch() {
        let shapes = trace("M-.1-10L.5.25");
        assert_eq!(shapes[0].0, vec![(-0.1, -10.), (0.5, 0.25)]);
    }
    #[test]
    fn frames_go_from_one_to_the_next() {
        let all = [(0., 0., Ease::Linear), (50., 10., Ease::InOut), (100., 20., Ease::Linear)];
        assert_eq!(keys(&all, 0.25), 5.);
        assert!((keys(&all, 0.75) - 15.).abs() < 0.01);
        assert_eq!(keys(&all, 1.), 20.);
    }
}
