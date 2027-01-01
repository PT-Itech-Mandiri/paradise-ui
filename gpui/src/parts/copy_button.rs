use crate::{Button, ButtonSize, ButtonVariant, Icon, IconButton};
use gpui::prelude::*;
use gpui::{App, ClipboardItem, ElementId, SharedString, Task, Window};
use std::time::Duration;

#[derive(Default)]
struct Done {
    now: bool,
    wait: Option<Task<()>>,
}
/// Copies a text and shows a tick for a moment. With words it is a button with words, without them only the picture.
#[derive(IntoElement)]
pub struct CopyButton {
    id: ElementId,
    text: SharedString,
    label: SharedString,
    words: Option<SharedString>,
    small: bool,
}
impl CopyButton {
    /// `text` goes to the clipboard.
    pub fn new(id: impl Into<ElementId>, text: impl Into<SharedString>) -> Self {
        Self { id: id.into(), text: text.into(), label: "Copy".into(), words: None, small: false }
    }
    /// The name of the button when it is only a picture.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
    pub fn small(mut self) -> Self {
        self.small = true;
        self
    }
    /// Words on the button.
    pub fn words(mut self, words: impl Into<SharedString>) -> Self {
        self.words = Some(words.into());
        self
    }
}
impl RenderOnce for CopyButton {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let done = window.use_keyed_state((self.id.clone(), "done"), cx, |_, _| Done::default());
        let now = done.read(cx).now;
        let text = self.text;
        let copy = move |_: &gpui::ClickEvent, _: &mut Window, cx: &mut App| {
            cx.write_to_clipboard(ClipboardItem::new_string(text.to_string()));
            done.update(cx, |d, cx| {
                d.now = true;
                d.wait = Some(cx.spawn(async move |this, cx| {
                    cx.background_executor().timer(Duration::from_millis(1600)).await;
                    this.update(cx, |d: &mut Done, cx| {
                        d.now = false;
                        cx.notify();
                    })
                    .ok();
                }));
                cx.notify();
            })
        };
        let icon = if now { Icon::Check } else { Icon::Copy };
        match self.words {
            Some(words) => Button::new(self.id, if now { "Copied".into() } else { words })
                .icon(icon)
                .variant(ButtonVariant::Outline)
                .on_click(copy)
                .into_any_element(),
            None => IconButton::new(self.id, icon, if now { "Copied".into() } else { self.label })
                .when(self.small, |b| b.size(ButtonSize::Small))
                .on_click(copy)
                .into_any_element(),
        }
    }
}
