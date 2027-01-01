use crate::theme::Theme;
use gpui::prelude::*;
use gpui::{App, BoxShadow, Corners, Div, Edges, ElementId, FocusHandle, Hsla, Pixels, Styled, Window, div, px};

/// Lines and corners that differ from side to side, which GPUI's own helpers cannot take in one go.
pub(crate) trait Skin: Styled + Sized {
    fn lines(mut self, w: &Edges<Pixels>, colour: Hsla) -> Self {
        let to = &mut self.style().border_widths;
        to.top = Some(w.top.into());
        to.right = Some(w.right.into());
        to.bottom = Some(w.bottom.into());
        to.left = Some(w.left.into());
        self.border_color(colour)
    }
    fn line(self, w: Pixels, colour: Hsla) -> Self {
        self.lines(&Edges::all(w), colour)
    }
    fn corners(mut self, r: &Corners<Pixels>) -> Self {
        let to = &mut self.style().corner_radii;
        to.top_left = Some(r.top_left.into());
        to.top_right = Some(r.top_right.into());
        to.bottom_right = Some(r.bottom_right.into());
        to.bottom_left = Some(r.bottom_left.into());
        self
    }
    /// Ground and line together. GPUI draws the two on their own, and at a round corner a hair of the ground would show
    /// outside the line. So the line lies under all of it and the ground on top, inside the line.
    fn plate(self, w: &Edges<Pixels>, line: Hsla, r: Pixels, ground: Hsla) -> Self
    where
        Self: ParentElement,
    {
        let even = w.top > px(0.) && [w.right, w.bottom, w.left].iter().all(|one| *one == w.top);
        let one = self.rounded(r).lines(w, line);
        if !even || line.a < 1. || ground.a < 1. || r <= w.top {
            return one.bg(ground);
        }
        one.bg(line).child(div().absolute().inset_0().rounded(r - w.top).bg(ground))
    }
}
impl<T: Styled> Skin for T {}

/// Shadows for something with a line. In CSS an inner shadow counts from the inside of the line, here from its outside.
pub(crate) fn inside(shadows: &[BoxShadow], line: Pixels) -> Vec<BoxShadow> {
    let mut all = shadows.to_vec();
    for one in all.iter_mut().filter(|one| one.inset) {
        one.spread_radius += line;
    }
    all
}
/// The focus of a control that is made anew with every drawing, and whether its ring shows.
pub(crate) fn focus_of(id: &ElementId, window: &mut Window, cx: &mut App) -> (FocusHandle, bool) {
    let focus = window.use_keyed_state((id.clone(), "focus"), cx, |_, cx| cx.focus_handle()).read(cx).clone();
    let ringed = focus.is_focused(window) && window.last_input_was_keyboard();
    (focus, ringed)
}
/// The ring of the keyboard, over the parent: two pixels of colour, `gap` pixels away from it, so it shows on every ground.
pub(crate) fn ring(t: &Theme, corner: Pixels, gap: Pixels) -> Div {
    let out = gap + px(2.);
    div()
        .absolute()
        .inset(-out)
        .border_2()
        .border_color(t.colours.ring)
        .rounded(if corner == px(0.) { corner } else { corner + out })
}
