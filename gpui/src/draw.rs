//! Shapes that GPUI has no element for: rings, arcs, polygons and lines, painted in a canvas. Points are in the pixels
//! of the canvas from its top left. Angles are in degrees, 0 at the top and clockwise, as one reads a dial.
// Until the parts of this batch are in.
#![allow(dead_code)]

use gpui::{Bounds, Canvas, Hsla, PathBuilder, Pixels, Point, Window, canvas, point, px};

/// Paints on a canvas of its own, which takes the size it is given. Nothing here is read aloud or pressed.
pub(crate) fn drawing(paint: impl FnOnce(&mut Pen) + 'static) -> Canvas<()> {
    canvas(|_, _, _| {}, move |bounds, _, window, _| paint(&mut Pen { bounds, window }))
}
/// Where `angle` points at `radius` from `centre`.
pub(crate) fn around(centre: (f32, f32), radius: f32, angle: f32) -> (f32, f32) {
    let a = angle.to_radians();
    (centre.0 + radius * a.sin(), centre.1 - radius * a.cos())
}
/// A point turned about another, clockwise.
pub(crate) fn turn((x, y): (f32, f32), about: (f32, f32), angle: f32) -> (f32, f32) {
    let (sin, cos) = angle.to_radians().sin_cos();
    let (dx, dy) = (x - about.0, y - about.1);
    (about.0 + dx * cos - dy * sin, about.1 + dx * sin + dy * cos)
}
/// The corners of a rectangle with round corners, as a polygon.
pub(crate) fn rounded(x: f32, y: f32, w: f32, h: f32, r: f32) -> Vec<(f32, f32)> {
    let r = r.min(w / 2.).min(h / 2.).max(0.);
    if r == 0. {
        return vec![(x, y), (x + w, y), (x + w, y + h), (x, y + h)];
    }
    let corners = [(x + w - r, y + r, 0.), (x + w - r, y + h - r, 90.), (x + r, y + h - r, 180.), (x + r, y + r, 270.)];
    corners.iter().flat_map(|&(cx, cy, from)| (0..=6).map(move |i| around((cx, cy), r, from + i as f32 * 15.))).collect()
}
/// The points of a circle or of a part of it.
pub(crate) fn arc_points(centre: (f32, f32), radius: f32, from: f32, to: f32) -> Vec<(f32, f32)> {
    let steps = (((to - from).abs() / 6.).ceil() as usize).max(1);
    (0..=steps).map(|i| around(centre, radius, from + (to - from) * i as f32 / steps as f32)).collect()
}
pub(crate) struct Pen<'a> {
    pub bounds: Bounds<Pixels>,
    pub window: &'a mut Window,
}
impl Pen<'_> {
    pub fn size(&self) -> (f32, f32) {
        (f32::from(self.bounds.size.width), f32::from(self.bounds.size.height))
    }
    fn at(&self, (x, y): (f32, f32)) -> Point<Pixels> {
        self.bounds.origin + point(px(x), px(y))
    }
    fn path(&mut self, mut path: PathBuilder, points: &[(f32, f32)], closed: bool, colour: Hsla) {
        let Some((first, rest)) = points.split_first() else { return };
        path.move_to(self.at(*first));
        for one in rest {
            path.line_to(self.at(*one));
        }
        if closed {
            path.close();
        }
        if let Ok(path) = path.build() {
            self.window.paint_path(path, colour);
        }
    }
    /// A filled shape.
    pub fn fill(&mut self, points: &[(f32, f32)], colour: Hsla) {
        self.path(PathBuilder::fill(), points, true, colour)
    }
    /// A line through the points.
    pub fn line(&mut self, points: &[(f32, f32)], wide: f32, colour: Hsla) {
        self.path(PathBuilder::stroke(px(wide)), points, false, colour)
    }
    /// A line round a shape.
    pub fn outline(&mut self, points: &[(f32, f32)], wide: f32, colour: Hsla) {
        self.path(PathBuilder::stroke(px(wide)), points, true, colour)
    }
    pub fn disc(&mut self, centre: (f32, f32), radius: f32, colour: Hsla) {
        self.fill(&arc_points(centre, radius, 0., 360.), colour)
    }
    /// A ring, or a part of one, `wide` across with its middle at `radius`.
    pub fn arc(&mut self, centre: (f32, f32), radius: f32, from: f32, to: f32, wide: f32, colour: Hsla) {
        if to > from {
            self.line(&arc_points(centre, radius, from, to), wide, colour)
        }
    }
    /// A filled rectangle with round corners.
    pub fn rect(&mut self, x: f32, y: f32, w: f32, h: f32, r: f32, colour: Hsla) {
        self.fill(&rounded(x, y, w, h, r), colour)
    }
}

#[cfg(test)]
mod tests {
    use super::{around, turn};
    #[test]
    fn a_dial_reads_from_the_top() {
        let (x, y) = around((0., 0.), 10., 90.);
        assert!((x - 10.).abs() < 1e-4 && y.abs() < 1e-4);
        let (x, y) = turn((0., -10.), (0., 0.), 90.);
        assert!((x - 10.).abs() < 1e-4 && y.abs() < 1e-4);
    }
}
