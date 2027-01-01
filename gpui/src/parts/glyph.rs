use crate::Icon;
use gpui::prelude::*;
use gpui::{App, ElementId, Hsla, Pixels, Role, SharedString, Window, div, px};

/// The Paradise icons: what we sell, and what an office and a yard need. Two drawings each.
#[rustfmt::skip]
#[path = "glyph_paths.rs"]
pub mod glyphs;

/// One icon, as an outline and filled. Each is a picture in SVG.
#[derive(Clone, Copy, Debug)]
pub struct GlyphPaths {
    pub name: &'static str,
    pub filled: &'static [u8],
    pub outline: &'static [u8],
}
/// One of our own icons: `Glyph::new(glyphs::FLANGE)`. Outlined it stands beside the other icons, filled it marks what
/// is chosen. It takes the colour of the words round it.
#[derive(IntoElement)]
pub struct Glyph {
    icon: GlyphPaths,
    filled: bool,
    size: Pixels,
    colour: Option<Hsla>,
    label: Option<(ElementId, SharedString)>,
}
impl Glyph {
    pub fn new(icon: GlyphPaths) -> Self {
        Self { icon, filled: false, size: px(24.), colour: None, label: None }
    }
    pub fn filled(mut self, filled: bool) -> Self {
        self.filled = filled;
        self
    }
    pub fn size(mut self, size: Pixels) -> Self {
        self.size = size;
        self
    }
    pub fn colour(mut self, colour: Hsla) -> Self {
        self.colour = Some(colour);
        self
    }
    /// What is read aloud. Without it the icon is only there to be seen.
    pub fn label(mut self, id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        self.label = Some((id.into(), label.into()));
        self
    }
}
impl RenderOnce for Glyph {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let picture = Icon::svg(if self.filled { self.icon.filled } else { self.icon.outline }).size(self.size);
        let picture = match self.colour {
            Some(colour) => picture.colour(colour),
            None => picture,
        };
        match self.label {
            Some((id, label)) => div().id(id).role(Role::Image).aria_label(label).flex_none().child(picture).into_any_element(),
            None => picture.into_any_element(),
        }
    }
}
