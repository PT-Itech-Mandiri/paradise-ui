use crate::{Dialog, DialogState, DrawerSide};
use gpui::prelude::*;
use gpui::{AnyElement, App, Entity, SharedString, Window};

/// A panel from the side, or from below. Keep its [`DialogState`] and open it as a [`Dialog`].
#[derive(IntoElement)]
pub struct Drawer(Dialog);
impl Drawer {
    pub fn new(state: &Entity<DialogState>, title: impl Into<SharedString>) -> Self {
        Self(Dialog::new(state, title).side(DrawerSide::Right))
    }
    pub fn from(mut self, side: DrawerSide) -> Self {
        self.0 = self.0.side(side);
        self
    }
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.0 = self.0.text(text);
        self
    }
    /// Buttons at its foot, which share its width.
    pub fn footer(mut self, one: impl IntoElement) -> Self {
        self.0 = self.0.footer(one);
        self
    }
}
impl ParentElement for Drawer {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.0.extend(more);
    }
}
impl RenderOnce for Drawer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        self.0
    }
}
