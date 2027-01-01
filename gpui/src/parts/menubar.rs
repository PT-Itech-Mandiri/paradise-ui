use crate::skin::Skin as _;
use crate::{Button, Menu, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, Role, Window, div, px};

/// File, Edit, View: menus beside each other in one box. Give each a ghost button as its trigger.
#[derive(IntoElement)]
pub struct Menubar {
    id: ElementId,
    menus: Vec<Menu<Button>>,
}
impl Menubar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), menus: vec![] }
    }
    pub fn menu(mut self, menu: Menu<Button>) -> Self {
        self.menus.push(menu);
        self
    }
}
impl RenderOnce for Menubar {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let s = &t.shape;
        div().flex().child(
            div()
                .id(self.id)
                .role(Role::MenuBar)
                .flex()
                .items_center()
                .gap(px(2.))
                .p(px(2.))
                .rounded(s.r_control + px(2.))
                .line(s.bw_control, t.colours.edge)
                .bg(t.colours.card)
                .children(self.menus),
        )
    }
}
