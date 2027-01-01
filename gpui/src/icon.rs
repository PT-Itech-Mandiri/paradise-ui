use gpui::prelude::*;
use gpui::{Animation, AnimationExt as _, App, Hsla, Pixels, Transformation, Window, percentage, px, svg};
use std::borrow::Cow;
use std::time::Duration;

/// A picture that takes the colour of the words round it. The names are icons of Tabler (MIT).
#[derive(Clone, Debug, IntoElement)]
pub struct Icon {
    svg: Cow<'static, [u8]>,
    size: Option<Pixels>,
    colour: Option<Hsla>,
    turns: bool,
}
macro_rules! icons {
    ($($name:ident = $file:literal),+ $(,)?) => {
        #[allow(non_upper_case_globals)]
        impl Icon {
            $(pub const $name: Icon = Icon::file(include_bytes!(concat!("../assets/icons/", $file, ".svg")));)+
        }
    };
}
icons! {
    Alert = "alert-triangle", ArrowRight = "arrow-right", Box = "box", Calendar = "calendar", Check = "check",
    ChevronDown = "chevron-down", ChevronLeft = "chevron-left", ChevronRight = "chevron-right", ChevronUp = "chevron-up", CircleCheck = "circle-check",
    CircleX = "xbox-x", Copy = "copy", Dots = "dots", Download = "download", File = "file", Info = "info-circle",
    Loader = "loader-2", Maximize = "maximize", Menu = "menu-2", Message = "message", Minus = "minus", Moon = "moon",
    Plus = "plus", Search = "search", Selector = "selector", Settings = "settings", Sidebar = "layout-sidebar", Square = "square",
    Sun = "sun", Trash = "trash", Truck = "truck", Users = "users", X = "x",
}
impl Icon {
    const fn file(svg: &'static [u8]) -> Self {
        Self { svg: Cow::Borrowed(svg), size: None, colour: None, turns: false }
    }
    /// An SVG of your own, drawn in one colour: `Icon::svg(include_bytes!("logo.svg"))`.
    pub fn svg(svg: impl Into<Cow<'static, [u8]>>) -> Self {
        Self { svg: svg.into(), size: None, colour: None, turns: false }
    }
    pub fn size(mut self, size: Pixels) -> Self {
        self.size = Some(size);
        self
    }
    pub fn colour(mut self, colour: Hsla) -> Self {
        self.colour = Some(colour);
        self
    }
    pub(crate) fn turning(mut self) -> Self {
        self.turns = true;
        self
    }
}
impl RenderOnce for Icon {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let one = svg()
            .data(&self.svg)
            .flex_none()
            .size(self.size.unwrap_or(px(18.)))
            .text_color(self.colour.unwrap_or_else(|| window.text_style().color));
        if !self.turns {
            return one.into_any_element();
        }
        // Slow instead of still with less movement, as on the web: a spinner that stands still says that it hangs.
        let time = if cx.reduce_motion() { 3000 } else { 1000 };
        one.with_animation("turn", Animation::new(Duration::from_millis(time)).repeat(), |one, at| {
            one.with_transformation(Transformation::rotate(percentage(at)))
        })
        .into_any_element()
    }
}
