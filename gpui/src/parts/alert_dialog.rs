use crate::{Button, ButtonVariant, Dialog, DialogState, Icon};
use gpui::prelude::*;
use gpui::{App, Entity, SharedString, Window, px};
use std::rc::Rc;

/// Asks before something that cannot be undone. A press beside it does not close it. Keep its [`DialogState`] and open it as
/// a [`Dialog`].
#[derive(IntoElement)]
pub struct AlertDialog {
    state: Entity<DialogState>,
    title: SharedString,
    text: Option<SharedString>,
    cancel: SharedString,
    action: SharedString,
    danger: bool,
    icon: Option<Icon>,
    on_action: Option<super::base::Then>,
}
impl AlertDialog {
    /// `action` says what happens: "Delete order", not "Yes".
    pub fn new(state: &Entity<DialogState>, title: impl Into<SharedString>, action: impl Into<SharedString>) -> Self {
        Self {
            state: state.clone(),
            title: title.into(),
            text: None,
            cancel: "Cancel".into(),
            action: action.into(),
            danger: false,
            icon: None,
            on_action: None,
        }
    }
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    pub fn cancel(mut self, words: impl Into<SharedString>) -> Self {
        self.cancel = words.into();
        self
    }
    /// What is done is lost for good: the button is red.
    pub fn danger(mut self) -> Self {
        self.danger = true;
        self
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    /// What the button of the action does. The box closes by itself.
    pub fn on_action(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_action = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for AlertDialog {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let close = {
            let state = self.state.clone();
            move |window: &mut Window, cx: &mut App| state.update(cx, |d, cx| d.close(window, cx))
        };
        let (back, done, then) = (close.clone(), close, self.on_action);
        let variant = if self.danger { ButtonVariant::Destructive } else { ButtonVariant::Primary };
        let mut one = Dialog::new(&self.state, self.title).stays().width(px(448.));
        if let Some(text) = self.text {
            one = one.text(text);
        }
        if let Some(icon) = self.icon {
            one = one.icon(icon, self.danger);
        }
        one.footer(
            Button::new("cancel", self.cancel)
                .variant(ButtonVariant::Outline)
                .on_click(move |_, window, cx| back(window, cx)),
        )
        .footer(Button::new("action", self.action).variant(variant).on_click(move |_, window, cx| {
            done(window, cx);
            if let Some(then) = &then {
                then(window, cx)
            }
        }))
    }
}
