use crate::Theme;
use gpui::prelude::*;
use gpui::{App, SharedString, Window, div, px};

/// A line between two things, across or upright, with words in it if they help.
#[derive(IntoElement, Default)]
pub struct Separator {
    upright: bool,
    label: Option<SharedString>,
}
impl Separator {
    pub fn new() -> Self {
        Self::default()
    }
    /// From top to bottom, as high as the row it stands in.
    pub fn upright(mut self) -> Self {
        self.upright = true;
        self
    }
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
}
impl RenderOnce for Separator {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        if self.upright {
            return div().flex_none().w(px(1.)).self_stretch().bg(c.border);
        }
        let line = || div().flex_1().h(px(1.)).bg(c.border);
        match self.label {
            None => div().flex_none().w_full().h(px(1.)).bg(c.border),
            Some(label) => div()
                .flex()
                .items_center()
                .gap(px(12.))
                .w_full()
                .text_size(t.metrics.fs_small)
                .text_color(c.muted_foreground)
                .child(line())
                .child(label)
                .child(line()),
        }
    }
}
