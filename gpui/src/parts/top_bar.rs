use super::base::heading;
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, Role, SharedString, Window, div, px};

/// The bar over a page, with a ground of its own, so nothing shows through. Keep it above what scrolls, and it stays.
/// This is not the bar of the window, which is [`crate::TitleBar`].
#[derive(IntoElement, Default)]
pub struct TopBar {
    children: Vec<AnyElement>,
}
impl TopBar {
    pub fn new() -> Self {
        Self::default()
    }
    /// Pushes what follows to the other end.
    pub fn space(mut self) -> Self {
        self.children.push(div().flex_1().into_any_element());
        self
    }
}
impl ParentElement for TopBar {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(more);
    }
}
impl RenderOnce for TopBar {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        div()
            .id("top-bar")
            .role(Role::Banner)
            .flex()
            .flex_none()
            .items_center()
            .w_full()
            .h(t.metrics.h_md + px(20.))
            .gap(px(12.))
            .px(px(24.))
            .border_b_1()
            .border_color(t.colours.border)
            .bg(t.colours.background)
            .children(self.children)
    }
}
/// The title of a page with its buttons. With little room the buttons go under it.
#[derive(IntoElement)]
pub struct PageHeader {
    title: SharedString,
    note: Option<SharedString>,
    actions: Vec<AnyElement>,
}
impl PageHeader {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self { title: title.into(), note: None, actions: vec![] }
    }
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
}
/// The buttons of the page.
impl ParentElement for PageHeader {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.actions.extend(more);
    }
}
impl RenderOnce for PageHeader {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        div()
            .flex()
            .flex_wrap()
            .w_full()
            .items_end()
            .justify_between()
            .gap_x(px(16.))
            .gap_y(px(12.))
            .child(
                div()
                    .min_w_0()
                    .child(heading(&t, self.title).text_size(px(28.)).line_height(px(35.)))
                    .children(
                        self.note.map(|note| {
                            div().mt(px(2.)).text_size(m.fs_control).text_color(c.muted_foreground).child(note)
                        }),
                    ),
            )
            .when(!self.actions.is_empty(), |d| {
                d.child(div().flex().flex_wrap().items_center().gap(px(8.)).children(self.actions))
            })
    }
}
