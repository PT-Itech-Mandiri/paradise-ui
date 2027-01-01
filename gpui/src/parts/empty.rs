use super::base::heading;
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, Hsla, Image, ImageFormat, Pixels, Rgba, SharedString, Window, div, img, px};
use std::sync::Arc;

/// A line drawing from the yard.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum DrawingName {
    /// An open crate with nothing in it.
    #[default]
    Crate,
    /// A rack with room for the pipe that was looked for.
    Rack,
    /// Two pipes that are not joined yet.
    Joint,
    /// A crate that is closed, strapped and ready.
    Packed,
    /// A hand wheel, to stand on a pipe.
    Wheel,
    /// A whole line with a valve and a gauge, for a page with room.
    Line,
}
impl DrawingName {
    pub const ALL: [Self; 6] = [Self::Crate, Self::Rack, Self::Joint, Self::Packed, Self::Wheel, Self::Line];
    /// The picture, and how wide it is for its height.
    fn svg(self) -> (&'static str, f32) {
        match self {
            Self::Crate => (include_str!("../../assets/drawings/crate.svg"), 160. / 120.),
            Self::Rack => (include_str!("../../assets/drawings/rack.svg"), 160. / 120.),
            Self::Joint => (include_str!("../../assets/drawings/joint.svg"), 160. / 120.),
            Self::Packed => (include_str!("../../assets/drawings/packed.svg"), 160. / 120.),
            Self::Wheel => (include_str!("../../assets/drawings/wheel.svg"), 80. / 67.),
            Self::Line => (include_str!("../../assets/drawings/line.svg"), 320. / 256.),
        }
    }
}
fn css(colour: Hsla) -> String {
    let c = Rgba::from(colour);
    let one = |v: f32| (v.clamp(0., 1.) * 255.).round() as u8;
    format!("#{:02x}{:02x}{:02x}{:02x}", one(c.r), one(c.g), one(c.b), one(c.a))
}
/// A drawing in the colours of the theme. Its size comes from its height.
#[derive(IntoElement)]
pub struct Drawing {
    of: DrawingName,
    high: Pixels,
}
impl Drawing {
    pub fn new(of: DrawingName) -> Self {
        Self { of, high: px(120.) }
    }
    pub fn height(mut self, high: Pixels) -> Self {
        self.high = high;
        self
    }
}
impl RenderOnce for Drawing {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let (svg, wide) = self.of.svg();
        let filled = svg
            .replace("{ink}", &css(c.muted_foreground))
            .replace("{face}", &css(c.card))
            .replace("{shade}", &css(c.muted))
            .replace("{mark}", &css(c.primary))
            .replace("{on}", &css(c.primary_foreground));
        // The picture is known by its bytes, so the same colours are drawn once.
        let picture = Arc::new(Image::from_bytes(ImageFormat::Svg, filled.into_bytes()));
        img(picture).flex_none().h(self.high).w(self.high * wide).max_w_full()
    }
}
/// Nothing here yet: why, and the one thing to do about it. What you put in it are the buttons for that.
#[derive(IntoElement)]
pub struct Empty {
    title: SharedString,
    text: Option<SharedString>,
    picture: Option<AnyElement>,
    actions: Vec<AnyElement>,
}
impl Empty {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self {
            title: title.into(),
            text: None,
            picture: Some(Drawing::new(DrawingName::default()).into_any_element()),
            actions: vec![],
        }
    }
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    /// A picture of your own.
    pub fn picture(mut self, picture: impl IntoElement) -> Self {
        self.picture = Some(picture.into_any_element());
        self
    }
    pub fn no_picture(mut self) -> Self {
        self.picture = None;
        self
    }
}
impl ParentElement for Empty {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.actions.extend(more);
    }
}
impl RenderOnce for Empty {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(px(4.))
            .w_full()
            .px(px(24.))
            .py(px(40.))
            .text_center()
            .text_size(m.fs_control)
            .children(self.picture.map(|picture| div().mb(px(12.)).child(picture)))
            .child(heading(&t, self.title).text_size(px(16.)).line_height(px(24.)))
            .children(self.text.map(|text| {
                div().max_w(m.fs_control * 24.).line_height(m.fs_control * 1.625).text_color(c.muted_foreground).child(text)
            }))
            .when(!self.actions.is_empty(), |d| {
                d.child(div().mt(px(16.)).flex().flex_wrap().justify_center().gap(px(8.)).children(self.actions))
            })
    }
}

#[cfg(test)]
mod tests {
    use super::DrawingName::*;

    /// A tag or a value that runs into the next word makes a drawing that does not show at all.
    #[test]
    fn the_drawings_are_whole() {
        for of in [Crate, Rack, Joint, Packed, Wheel, Line] {
            let svg = of.svg().0;
            let name = |tag: &str| tag.split([' ', '>']).next().unwrap_or_default().contains('=');
            assert!(!svg.split('<').any(name), "{of:?}: a tag runs into its first value");
            assert!(!svg.split('"').skip(2).step_by(2).any(|after| after.starts_with(char::is_alphabetic)), "{of:?}");
        }
    }
}
