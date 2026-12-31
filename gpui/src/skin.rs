use crate::theme::Theme;
use gpui::prelude::*;
use gpui::{Corners, Div, Edges, Hsla, Pixels, Styled, div, px};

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
}
impl<T: Styled> Skin for T {}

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
