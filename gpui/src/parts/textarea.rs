use crate::colour::mix;
use crate::feel::Feel;
use crate::skin::{Skin as _, inside, ring};
use crate::{TextareaState, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, Entity, Role, SharedString, Window, div, px};
use gpui_base::input::InputAccessibility;

/// Several lines to type in. It grows with what is typed as far as its [`TextareaState`] says:
///
/// ```ignore
/// let note = cx.new(|cx| TextareaState::new(window, cx).auto_grow(3, 12).placeholder("A remark"));
/// Textarea::new(&note).label("Remark")
/// ```
#[derive(IntoElement)]
pub struct Textarea {
    state: Entity<TextareaState>,
    label: Option<SharedString>,
    invalid: bool,
    low: bool,
}
impl Textarea {
    pub fn new(state: &Entity<TextareaState>) -> Self {
        Self { state: state.clone(), label: None, invalid: false, low: false }
    }
    /// What a screen reader calls it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
    /// As low as one line while nothing is in it, as in [`crate::ChatComposer`].
    pub(super) fn low(mut self) -> Self {
        self.low = true;
        self
    }
    pub fn invalid(mut self, invalid: bool) -> Self {
        self.invalid = invalid;
        self
    }
}
impl RenderOnce for Textarea {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let id: ElementId = ("textarea", self.state.entity_id()).into();
        let (disabled, readonly, focus) = self.state.update(cx, |state, _| {
            state.set_accessibility(
                InputAccessibility::new(Some(Role::MultilineTextInput))
                    .with_label(self.label.clone())
                    .with_placeholder(Some(state.presentation().placeholder().clone())),
            );
            let p = state.presentation();
            (p.is_disabled(), p.is_readonly(), p.focus_handle().clone())
        });
        let feel = Feel::of(&id, !disabled, &t, window, cx);
        let line = if self.invalid { c.destructive } else { mix(c.input, c.foreground.opacity(0.7), feel.hover) };
        let field = gpui_base::InputBase::new(id)
            .semantic_owner(self.state.entity_id())
            .relative()
            .flex()
            .w_full()
            .min_w_0()
            .min_h(if self.low { m.h_md } else { m.h_md * 2.2 })
            .px(m.pad_field)
            .py(if self.low { px(8.) } else { px(10.) })
            .rounded(s.r_field)
            .lines(&s.bw_field, line)
            .bg(if readonly { c.muted } else { c.card })
            .shadow(inside(&s.sh_field, s.bw_field.top))
            .text_size(m.fs_control)
            .line_height(m.fs_control * 1.5)
            .text_color(c.foreground)
            .when(disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .child(div().flex_1().min_w_0().child(gpui_base::Textarea::new(&self.state)))
            .when(focus.is_focused(window), |d| d.child(ring(&t, s.r_field, px(2.))));
        feel.wire(field)
    }
}
