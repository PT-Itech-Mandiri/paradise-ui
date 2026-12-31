use crate::colour::mix;
use crate::feel::Feel;
use crate::skin::{Skin as _, inside, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, Entity, Role, SharedString, Window, div, px};
use gpui_base::input::{InputAccessibility, InputState};

/// One line to type in. The text, the caret, undo and the clipboard are in the [`InputState`]:
///
/// ```ignore
/// let name = cx.new(|cx| InputState::new(window, cx).placeholder("Name of the customer"));
/// TextInput::new(&name).label("Name")
/// ```
#[derive(IntoElement)]
pub struct TextInput {
    state: Entity<InputState>,
    label: Option<SharedString>,
    icon: Option<Icon>,
    invalid: bool,
}
impl TextInput {
    pub fn new(state: &Entity<InputState>) -> Self {
        Self { state: state.clone(), label: None, icon: None, invalid: false }
    }
    /// What a screen reader calls it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
    /// A picture before the text, such as a looking glass.
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    pub fn invalid(mut self, invalid: bool) -> Self {
        self.invalid = invalid;
        self
    }
}
impl RenderOnce for TextInput {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let id: ElementId = ("text-input", self.state.entity_id()).into();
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
        let line = if self.invalid {
            c.destructive
        } else {
            mix(c.input, c.foreground.opacity(0.7), feel.hover)
        };
        let field = gpui_base::InputBase::new(id)
            .semantic_owner(self.state.entity_id())
            .relative()
            .flex()
            .items_center()
            .gap(px(8.))
            .w_full()
            .min_w_0()
            .h(m.h_md)
            .px(m.pad_field)
            .rounded(s.r_field)
            .lines(&s.bw_field, line)
            .bg(if readonly { c.muted } else { c.card })
            .shadow(inside(&s.sh_field, s.bw_field.top))
            .text_size(m.fs_control)
            .line_height(m.fs_control * 1.43)
            .text_color(c.foreground)
            .when(disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .children(self.icon.map(|i| i.colour(c.muted_foreground)))
            .child(div().flex_1().min_w_0().child(gpui_base::Input::new(&self.state)))
            // As in a browser, a field shows its ring for the mouse too: the next key goes there.
            .when(focus.is_focused(window), |d| d.child(ring(&t, s.r_field, px(2.))));
        feel.wire(field)
    }
}
