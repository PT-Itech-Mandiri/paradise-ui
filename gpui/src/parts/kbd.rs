use crate::Theme;
use gpui::prelude::*;
use gpui::{App, FontWeight, SharedString, Window, div, px};

/// A key of the keyboard, or several pressed together. It only shows them: bind them in your app.
#[derive(IntoElement)]
pub struct Kbd(Vec<SharedString>);
impl Kbd {
    pub fn new(key: impl Into<SharedString>) -> Self {
        Self(vec![key.into()])
    }
    /// Keys pressed together.
    pub fn keys(keys: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        Self(keys.into_iter().map(Into::into).collect())
    }
}
impl RenderOnce for Kbd {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        div().flex().flex_none().items_center().gap(px(4.)).children(self.0.into_iter().map(|key| {
            div()
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .h(px(20.))
                .min_w(px(20.))
                .px(px(6.))
                .rounded(t.shape.r_item.min(px(5.)))
                .border_1()
                .border_b_2()
                .border_color(c.edge)
                .bg(c.card)
                .text_size(px(11.))
                .line_height(px(11.))
                .font_weight(FontWeight::SEMIBOLD)
                .text_color(c.muted_foreground)
                .child(key)
        }))
    }
}
