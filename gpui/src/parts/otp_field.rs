use super::base::{Give, figures};
use crate::skin::{Skin as _, focus_of, inside, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Keystroke, MouseButton, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// The code from a message, one box for each figure or letter. It can be pasted whole. You keep the value.
#[derive(IntoElement)]
pub struct OtpField {
    id: ElementId,
    label: SharedString,
    value: SharedString,
    length: usize,
    split: Option<usize>,
    invalid: bool,
    disabled: bool,
    on_change: Option<Give<SharedString>>,
    on_complete: Option<Give<SharedString>>,
}
impl OtpField {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            value: SharedString::default(),
            length: 6,
            split: None,
            invalid: false,
            disabled: false,
            on_change: None,
            on_complete: None,
        }
    }
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = value.into();
        self
    }
    pub fn length(mut self, length: usize) -> Self {
        self.length = length.max(1);
        self
    }
    /// A dash after every so many boxes.
    pub fn split(mut self, every: usize) -> Self {
        self.split = Some(every.max(1));
        self
    }
    pub fn invalid(mut self, invalid: bool) -> Self {
        self.invalid = invalid;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
    /// When the last box is filled.
    pub fn on_complete(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_complete = Some(Rc::new(then));
        self
    }
}
/// The value after a key: a letter or a figure goes after what is there, backspace takes the last one, and a paste goes in
/// whole. `None` when the key is not for the field.
fn after(value: &str, key: &Keystroke, pasted: Option<&str>, length: usize) -> Option<String> {
    let mut all: Vec<char> = value.chars().collect();
    if let Some(pasted) = pasted {
        all = pasted.chars().filter(|c| c.is_alphanumeric()).collect();
    } else if key.key == "backspace" {
        all.pop();
    } else {
        let typed = key.key_char.as_deref().or((key.key.chars().count() == 1).then_some(key.key.as_str()))?;
        let c = typed.chars().next().filter(|c| c.is_alphanumeric())?;
        if all.len() >= length {
            all.pop();
        }
        all.push(c);
    }
    all.truncate(length);
    Some(all.into_iter().collect())
}
impl RenderOnce for OtpField {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let (focus, _) = focus_of(&self.id, window, cx);
        let focused = focus.is_focused(window);
        let chars: Vec<char> = self.value.chars().collect();
        let at = chars.len().min(self.length - 1);
        let boxes = (0..self.length).flat_map(|i| {
            let dash = self.split.filter(|every| i > 0 && i % every == 0).map(|_| {
                div().flex_none().h(px(2.)).w(px(10.)).rounded_full().bg(c.input).into_any_element()
            });
            let line = if self.invalid { c.destructive } else { c.input };
            let one = figures(div())
                .relative()
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .h(m.h_lg * 1.05)
                .w(px(44.))
                .rounded(s.r_field)
                .lines(&s.bw_field, line)
                .bg(c.card)
                .shadow(inside(&s.sh_field, s.bw_field.top))
                .text_size(px(18.))
                .font_weight(FontWeight::BOLD)
                .children(chars.get(i).map(|c| c.to_string()))
                .when(focused && i == at, |d| d.child(ring(&t, s.r_field, px(1.))))
                .into_any_element();
            dash.into_iter().chain(std::iter::once(one))
        });
        let (value, length) = (self.value.clone(), self.length);
        let (change, complete) = (self.on_change, self.on_complete);
        let press = focus.clone();
        div().flex().child(
            div()
                .id(self.id)
                .role(Role::TextInput)
                .aria_label(SharedString::from(format!("{}, {} of {length} filled", self.label, chars.len())))
                .flex()
                .items_center()
                .gap(px(8.))
                .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
                .when(!self.disabled, |d| {
                    d.cursor_text()
                        .track_focus(&focus.tab_stop(true))
                        .on_mouse_down(MouseButton::Left, move |_, window, cx| press.focus(window, cx))
                        .on_key_down(move |e, window, cx| {
                            let k = &e.keystroke;
                            let command = k.modifiers.control || k.modifiers.platform;
                            let pasted = (command && k.key == "v")
                                .then(|| cx.read_from_clipboard().and_then(|item| item.text()))
                                .flatten();
                            if k.key == "tab" || (command && pasted.is_none()) {
                                return;
                            }
                            let Some(next) = after(&value, k, pasted.as_deref(), length) else { return };
                            cx.stop_propagation();
                            let next = SharedString::from(next);
                            if next == value {
                                return;
                            }
                            if let Some(then) = &change {
                                then(&next, window, cx)
                            }
                            if next.chars().count() == length
                                && let Some(then) = &complete
                            {
                                then(&next, window, cx)
                            }
                        })
                })
                .children(boxes),
        )
    }
}
#[cfg(test)]
mod tests {
    use super::after;
    use gpui::Keystroke;
    #[test]
    fn typing_taking_back_and_pasting() {
        let key = |k| Keystroke::parse(k).expect("a key");
        assert_eq!(after("12", &key("3"), None, 6), Some("123".into()));
        assert_eq!(after("12", &key("backspace"), None, 6), Some("1".into()));
        assert_eq!(after("123456", &key("7"), None, 6), Some("123457".into()));
        assert_eq!(after("1", &key("ctrl-v"), Some(" 482-913 0"), 6), Some("482913".into()));
        assert_eq!(after("1", &key("left"), None, 6), None);
    }
}
