use super::base::{Then, pressable};
use crate::skin::ring;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, SharedString, Window, div, px};
use std::rc::Rc;

/// Something a person put there and can take away.
#[derive(IntoElement)]
pub struct Tag {
    id: ElementId,
    label: SharedString,
    icon: Option<Icon>,
    remove: Option<Then>,
}
impl Tag {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), icon: None, remove: None }
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    /// Gives it a cross. Take it out of your list in here.
    pub fn on_remove(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.remove = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Tag {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let cross = self.remove.map(|then| {
            let id: ElementId = (self.id.clone(), "remove").into();
            let (button, ringed) = pressable(&id, format!("Remove {}", self.label), false, Some(then), window, cx);
            let (over, ink) = (c.accent, c.foreground);
            button
                .relative()
                .justify_center()
                .flex_none()
                .size(px(18.))
                .rounded_full()
                .text_color(c.muted_foreground)
                .hover(move |d| d.bg(over).text_color(ink))
                .child(Icon::X.size(px(14.)))
                .when(ringed, |d| d.child(ring(&t, px(9.), px(0.))))
        });
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(px(6.))
            .h(m.h_sm * 0.88)
            .max_w_full()
            .px(px(10.))
            .when(cross.is_some(), |d| d.pr(px(4.)))
            .rounded(s.r_tag)
            .border_1()
            .border_color(c.edge)
            .bg(c.card)
            .text_size(m.fs_small)
            .line_height(m.fs_small * 1.5)
            .font_weight(FontWeight::MEDIUM)
            .children(self.icon.map(|i| i.size(px(14.))))
            .child(div().min_w_0().truncate().child(self.label))
            .children(cross)
    }
}
/// Tags in a row that goes on to the next line.
#[derive(IntoElement, Default)]
pub struct TagList(Vec<AnyElement>);
impl TagList {
    pub fn new() -> Self {
        Self::default()
    }
}
impl ParentElement for TagList {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.0.extend(more);
    }
}
impl RenderOnce for TagList {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        div().flex().flex_wrap().items_center().gap(px(8.)).min_w_0().max_w_full().children(self.0)
    }
}
