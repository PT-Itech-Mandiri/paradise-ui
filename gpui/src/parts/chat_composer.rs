use crate::{Button, ButtonVariant, FileItem, Icon, IconButton, Textarea, TextareaState, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, Entity, PathPromptOptions, Role, SharedString, Window, div, px};
use std::path::PathBuf;
use std::rc::Rc;

/// What is sent: the words, without room at their ends, and the files that were added.
#[derive(Clone, Debug, PartialEq)]
pub struct Message {
    pub text: SharedString,
    pub files: Vec<PathBuf>,
}
type Send = Rc<dyn Fn(&Message, &mut Window, &mut App) -> bool>;
#[derive(Default)]
struct Held {
    files: Vec<PathBuf>,
    failed: bool,
}
/// A box for a message. Enter sends and Shift with Enter starts a line. You keep the [`TextareaState`].
#[derive(IntoElement)]
pub struct ChatComposer {
    id: ElementId,
    state: Entity<TextareaState>,
    label: SharedString,
    attach: bool,
    sending: bool,
    disabled: bool,
    on_send: Option<Send>,
}
impl ChatComposer {
    /// Give the state a placeholder and `auto_grow(1, 8)`.
    pub fn new(id: impl Into<ElementId>, state: &Entity<TextareaState>) -> Self {
        Self {
            id: id.into(),
            state: state.clone(),
            label: "Message".into(),
            attach: true,
            sending: false,
            disabled: false,
            on_send: None,
        }
    }
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
    /// Without the button that adds files.
    pub fn no_files(mut self) -> Self {
        self.attach = false;
        self
    }
    /// The message is on its way: nothing can be changed.
    pub fn sending(mut self, sending: bool) -> Self {
        self.sending = sending;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    /// Say `true` when it was taken: the box is emptied. With `false` everything stays, and the box says it was not sent.
    pub fn on_send(mut self, then: impl Fn(&Message, &mut Window, &mut App) -> bool + 'static) -> Self {
        self.on_send = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for ChatComposer {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let held = window.use_keyed_state((self.id.clone(), "held"), cx, |_, _| Held::default());
        let (files, failed) = {
            let h = held.read(cx);
            (h.files.clone(), h.failed)
        };
        let empty = self.state.read(cx).value().trim().is_empty() && files.is_empty();
        let (state, then) = (self.state.clone(), self.on_send);
        let busy = self.sending || self.disabled;
        let send: super::base::Then = {
            let (held, state) = (held.clone(), state.clone());
            Rc::new(move |window, cx| {
                let message = Message {
                    text: state.read(cx).value().trim().to_string().into(),
                    files: held.read(cx).files.clone(),
                };
                if busy || (message.text.is_empty() && message.files.is_empty()) {
                    return;
                }
                let Some(then) = &then else { return };
                let taken = then(&message, window, cx);
                held.update(cx, |h, cx| {
                    h.failed = !taken;
                    if taken {
                        h.files.clear();
                    }
                    cx.notify();
                });
                if taken {
                    state.update(cx, |s, cx| s.set_value("", window, cx));
                }
            })
        };
        let items = files.iter().enumerate().map(|(i, path)| {
            let name = path.file_name().map_or_else(|| path.to_string_lossy(), |n| n.to_string_lossy()).to_string();
            let size = std::fs::metadata(path).ok().map(|m| m.len());
            let held = held.clone();
            let mut item = FileItem::new(("attached", i), name);
            if let Some(size) = size {
                item = item.size(size);
            }
            if !self.sending {
                item = item.on_remove(move |_, cx| {
                    held.update(cx, |h, cx| {
                        if i < h.files.len() {
                            h.files.remove(i);
                        }
                        cx.notify();
                    })
                });
            }
            item
        });
        let attach = self.attach.then(|| {
            let held = held.clone();
            IconButton::new((self.id.clone(), "attach"), Icon::Paperclip, "Attach files").disabled(busy).on_click(
                move |_, window, cx| {
                    let chosen = cx.prompt_for_paths(PathPromptOptions {
                        files: true,
                        directories: false,
                        multiple: true,
                        prompt: None,
                    });
                    let held = held.clone();
                    window
                        .spawn(cx, async move |cx| {
                            if let Ok(Ok(Some(paths))) = chosen.await {
                                // A window that has closed meanwhile has nothing to be told.
                                cx.update(|_, cx| {
                                    held.update(cx, |h, cx| {
                                        h.files.extend(paths);
                                        cx.notify();
                                    })
                                })
                                .ok();
                            }
                        })
                        .detach();
                },
            )
        });
        let press = send.clone();
        let button = Button::new((self.id.clone(), "send-key"), "Send")
            .variant(ButtonVariant::Primary)
            .icon(Icon::Send)
            .loading(self.sending)
            .disabled(self.disabled || empty)
            .on_click(move |_, window, cx| press(window, cx));
        div()
            .id(self.id)
            .role(Role::Form)
            .aria_label(self.label.clone())
            .flex()
            .flex_col()
            .gap(px(8.))
            .w_full()
            .min_w_0()
            // Before the field has it, or Enter would start a line.
            .capture_action(move |enter: &gpui_base::input::Enter, window, cx| {
                if !enter.secondary && !enter.shift {
                    cx.stop_propagation();
                    send(window, cx)
                }
            })
            .when(!files.is_empty(), |d| d.child(div().flex().flex_col().gap(px(6.)).children(items)))
            .child(Textarea::new(&self.state).label(self.label).low())
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(8.))
                    .children(attach)
                    .child(
                        div()
                            .flex_1()
                            .min_w_0()
                            .text_right()
                            .text_size(m.fs_small)
                            .text_color(c.destructive)
                            .when(failed, |d| d.child("Not sent. Try again.")),
                    )
                    .child(button),
            )
    }
}
