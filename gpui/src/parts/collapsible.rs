use super::base::{Give, Then, pressable, room};
use crate::skin::ring;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, SharedString, Window, div, px};
use gpui_base::transition;
use std::rc::Rc;

/// More that can be shown under a line. You keep whether it is open.
#[derive(IntoElement)]
pub struct Collapsible {
    id: ElementId,
    label: SharedString,
    open: bool,
    content: Vec<AnyElement>,
    on_change: Option<Give<bool>>,
}
impl Collapsible {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), open: false, content: vec![], on_change: None }
    }
    pub fn open(mut self, open: bool) -> Self {
        self.open = open;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl ParentElement for Collapsible {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.content.extend(more);
    }
}
impl RenderOnce for Collapsible {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let open = self.open;
        let then = self.on_change.map(|then| Rc::new(move |window: &mut Window, cx: &mut App| then(&!open, window, cx)) as Then);
        let turn = transition((self.id.clone(), "turn"), if open { 0.25_f32 } else { 0. }, t.glide(), window, cx);
        let (button, ringed) = pressable(&self.id, self.label.clone(), false, then, window, cx);
        let over = c.link;
        let head = button
            .relative()
            .flex_none()
            .gap(px(6.))
            .min_h(m.h_sm)
            .pr(px(8.))
            .aria_expanded(open)
            .text_size(m.fs_control)
            .font_weight(FontWeight::SEMIBOLD)
            .hover(move |d| d.text_color(over))
            .child(Icon::ChevronRight.colour(c.muted_foreground).turned(turn))
            .child(self.label)
            .when(ringed, |d| d.child(ring(&t, t.shape.r_item, px(0.))));
        let content = self.content;
        let body = room(&self.id, open, &t, window, cx, move |_, _| div().pt(px(8.)).children(content));
        div().flex().flex_col().items_start().w_full().child(head).children(body)
    }
}
