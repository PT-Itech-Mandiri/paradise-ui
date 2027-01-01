use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Role, Window, div, px};
use std::rc::Rc;

/// Fields under each other, with their buttons at the end. Enter in a field sends it. Check your values there and give each
/// wrong [`crate::Field`] its `error`.
#[derive(IntoElement)]
pub struct Form {
    id: ElementId,
    children: Vec<AnyElement>,
    actions: Vec<AnyElement>,
    on_submit: Option<super::base::Then>,
}
impl Form {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), children: vec![], actions: vec![], on_submit: None }
    }
    /// A button at the end, the most important one last.
    pub fn action(mut self, one: impl IntoElement) -> Self {
        self.actions.push(one.into_any_element());
        self
    }
    /// What Enter in a field does. Do the same from your button.
    pub fn on_submit(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_submit = Some(Rc::new(then));
        self
    }
}
impl ParentElement for Form {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(more);
    }
}
impl RenderOnce for Form {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let then = self.on_submit;
        div()
            .id(self.id)
            .role(Role::Form)
            .flex()
            .flex_col()
            .gap(t.metrics.gap_box)
            .w_full()
            // An input lets Enter go on to what is round it.
            .on_action(move |enter: &gpui_base::input::Enter, window, cx| {
                if !enter.secondary
                    && !enter.shift
                    && let Some(then) = &then
                {
                    then(window, cx)
                }
            })
            .children(self.children)
            .when(!self.actions.is_empty(), |d| d.child(div().flex().justify_end().gap(px(8.)).children(self.actions)))
    }
}
