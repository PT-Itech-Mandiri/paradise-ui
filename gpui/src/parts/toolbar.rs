use crate::skin::Skin as _;
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Role, SharedString, Window, div, px};

/// Tools in a row. The arrow keys go along them. Put small ghost buttons, toggles and [`Toolbar::line`] in it.
#[derive(IntoElement)]
pub struct Toolbar {
    id: ElementId,
    label: SharedString,
    tools: Vec<Option<AnyElement>>,
}
impl Toolbar {
    /// `label` says what the tools are for. It is read aloud and not shown.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), tools: vec![] }
    }
    /// A line between two groups of tools.
    pub fn line(mut self) -> Self {
        self.tools.push(None);
        self
    }
}
impl ParentElement for Toolbar {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.tools.extend(more.into_iter().map(Some));
    }
}
impl RenderOnce for Toolbar {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, s) = (&t.colours, &t.shape);
        let line = c.border;
        div().flex().max_w_full().child(
            div()
                .id(self.id)
                .role(Role::Toolbar)
                .aria_label(self.label)
                .flex()
                .flex_wrap()
                .items_center()
                .gap(px(2.))
                .p(px(4.))
                .rounded(s.r_control + px(3.))
                .line(s.bw_control, c.edge)
                .bg(c.card)
                .on_key_down(|e, window, cx| match e.keystroke.key.as_str() {
                    "right" => window.focus_next(cx),
                    "left" => window.focus_prev(cx),
                    _ => {}
                })
                .children(self.tools.into_iter().map(move |tool| {
                    tool.unwrap_or_else(|| div().mx(px(4.)).h(px(20.)).w(px(1.)).bg(line).into_any_element())
                })),
        )
    }
}
