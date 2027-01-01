use super::base::field;
use crate::colour::mix;
use crate::feel::Feel;
use crate::skin::ring;
use crate::{InputState, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Entity, Role, SharedString, Window, div, px};
use gpui_base::input::InputAccessibility;

/// A field with a picture, a unit or a button inside its line.
#[derive(IntoElement)]
pub struct InputGroup {
    state: Entity<InputState>,
    label: Option<SharedString>,
    start: Vec<AnyElement>,
    end: Vec<AnyElement>,
    invalid: bool,
}
impl InputGroup {
    pub fn new(state: &Entity<InputState>) -> Self {
        Self { state: state.clone(), label: None, start: vec![], end: vec![], invalid: false }
    }
    /// What a screen reader calls it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
    /// Words or an icon before what is typed.
    pub fn start(mut self, one: impl IntoElement) -> Self {
        self.start.push(one.into_any_element());
        self
    }
    /// Words, an icon or a small button after it.
    pub fn end(mut self, one: impl IntoElement) -> Self {
        self.end.push(one.into_any_element());
        self
    }
    pub fn invalid(mut self, invalid: bool) -> Self {
        self.invalid = invalid;
        self
    }
}
impl RenderOnce for InputGroup {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let id: ElementId = ("input-group", self.state.entity_id()).into();
        let (disabled, readonly, focus) = self.state.update(cx, |state, _| {
            state.set_accessibility(
                InputAccessibility::new(Some(Role::TextInput))
                    .with_label(self.label.clone())
                    .with_placeholder(Some(state.presentation().placeholder().clone())),
            );
            let p = state.presentation();
            (p.is_disabled(), p.is_readonly(), p.focus_handle().clone())
        });
        let feel = Feel::of(&id, !disabled, &t, window, cx);
        let line = if self.invalid { c.destructive } else { mix(c.input, c.foreground.opacity(0.7), feel.hover) };
        let addon = |parts: Vec<AnyElement>| {
            div().flex().flex_none().items_center().gap(px(4.)).text_color(c.muted_foreground).children(parts)
        };
        let typed = div().flex_1().min_w_0().child(gpui_base::Input::new(&self.state));
        let one = field(&t, line, if readonly { c.muted } else { c.card })
            .id(id)
            .gap(px(8.))
            .when(self.start.is_empty(), |d| d.pl(m.pad_field))
            .when(self.end.is_empty(), |d| d.pr(m.pad_field))
            .when(disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .when(!self.start.is_empty(), |d| d.child(addon(self.start).pl(m.pad_field)))
            .child(typed)
            .when(!self.end.is_empty(), |d| d.child(addon(self.end).pr(px(4.))))
            .when(focus.is_focused(window), |d| d.child(ring(&t, s.r_field, px(2.))));
        feel.wire(one)
    }
}
