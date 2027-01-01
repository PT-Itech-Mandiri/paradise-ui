use super::base::Then;
use super::menu::label;
use super::suggest::{Typed, keys, line, matches};
use crate::{Dialog, DialogState, Icon, InputState, Kbd, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, Entity, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// One page or action of a [`Command`] box.
#[derive(Clone)]
pub struct CommandLine {
    label: SharedString,
    icon: Option<Icon>,
    keys: Option<SharedString>,
    words: SharedString,
    then: Then,
}
impl CommandLine {
    pub fn new(label: impl Into<SharedString>, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        Self { label: label.into(), icon: None, keys: None, words: SharedString::default(), then: Rc::new(then) }
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    /// The keys that do the same. They are only shown: bind them in your app.
    pub fn keys(mut self, keys: impl Into<SharedString>) -> Self {
        self.keys = Some(keys.into());
        self
    }
    /// Other words it is found by.
    pub fn words(mut self, words: impl Into<SharedString>) -> Self {
        self.words = words.into();
        self
    }
}
/// Every page and every action from the keyboard. Keep a [`DialogState`] and the [`InputState`] of what is typed, and open it
/// with [`Command::open`] from a key of your own, such as Ctrl K. It opens without a movement.
#[derive(IntoElement)]
pub struct Command {
    state: Entity<DialogState>,
    query: Entity<InputState>,
    groups: Vec<(SharedString, Vec<CommandLine>)>,
}
impl Command {
    pub fn new(state: &Entity<DialogState>, query: &Entity<InputState>) -> Self {
        Self { state: state.clone(), query: query.clone(), groups: vec![] }
    }
    /// Lines under a name.
    pub fn group(mut self, name: impl Into<SharedString>, lines: impl IntoIterator<Item = CommandLine>) -> Self {
        self.groups.push((name.into(), lines.into_iter().collect()));
        self
    }
    /// Opens the box, empty, with the keys in its field.
    pub fn open(state: &Entity<DialogState>, query: &Entity<InputState>, window: &mut Window, cx: &mut App) {
        query.update(cx, |q, cx| q.set_value("", window, cx));
        state.update(cx, |d, cx| d.open(window, cx));
        query.update(cx, |q, cx| q.focus(window, cx));
    }
}
impl RenderOnce for Command {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let id: gpui::ElementId = ("command", self.state.entity_id()).into();
        let typed = Typed::of(&id, &self.query, window, cx);
        let words = self.query.read(cx).value().to_string();
        let mut all: Vec<CommandLine> = vec![];
        let mut groups = vec![];
        for (name, lines) in self.groups {
            let found: Vec<CommandLine> = lines
                .into_iter()
                .filter(|l| matches(&format!("{} {}", l.label, l.words), &words))
                .collect();
            if !found.is_empty() {
                groups.push((name, all.len(), found.len()));
                all.extend(found);
            }
        }
        let count = all.len();
        let at = typed.read(cx).at.min(count.saturating_sub(1));
        // It is open as long as the box is, whether the field is looked at or not.
        let state = self.state.clone();
        let take: super::base::Give<usize> = {
            let (all, state) = (all.clone(), state.clone());
            Rc::new(move |i, window, cx| {
                let Some(one) = all.get(*i) else { return };
                let then = one.then.clone();
                state.update(cx, |d, cx| d.close(window, cx));
                then(window, cx)
            })
        };
        if self.state.read(cx).is_open() && !typed.read(cx).open {
            typed.update(cx, |t, _| t.open = true);
        }
        let scroll = typed.read(cx).scroll.clone();
        let rows: Vec<AnyElement> = groups
            .into_iter()
            .flat_map(|(name, from, len)| {
                let lines = all[from..from + len].iter().enumerate().map(|(n, one)| {
                    let (i, take) = (from + n, take.clone());
                    line(&typed, i, at == i, &t)
                        .role(Role::ListBoxOption)
                        .aria_label(one.label.clone())
                        .on_click(move |_, window, cx| take(&i, window, cx))
                        .children(one.icon.clone().map(|i| i.colour(c.muted_foreground)))
                        .child(div().flex_1().min_w_0().truncate().child(one.label.clone()))
                        .children(one.keys.clone().map(Kbd::new))
                        .into_any_element()
                });
                std::iter::once(label(name, &t).into_any_element()).chain(lines).collect::<Vec<_>>()
            })
            .collect();
        let head = div()
            .flex()
            .flex_none()
            .items_center()
            .gap(px(10.))
            .h(m.h_lg + px(8.))
            .px(px(16.))
            .border_b_1()
            .border_color(c.border)
            .child(Icon::Search.colour(c.muted_foreground))
            .child(div().flex_1().min_w_0().line_height(m.fs_control * 1.43).child(gpui_base::Input::new(&self.query)))
            .child(Kbd::new("Esc"));
        let body = if rows.is_empty() {
            div()
                .px(px(16.))
                .py(px(24.))
                .text_center()
                .text_color(c.muted_foreground)
                .child("No page or action with that name")
                .into_any_element()
        } else {
            div()
                .id("lines")
                .role(Role::ListBox)
                .flex()
                .flex_col()
                .max_h(px(360.))
                .overflow_y_scroll()
                .track_scroll(&scroll)
                .p(px(4.))
                .children(rows)
                .into_any_element()
        };
        let keys = keys(&typed, count, take);
        let escape = state.clone();
        let inside = div()
            .flex()
            .flex_col()
            .capture_key_down(move |e, window, cx| {
                // Escape closes the box, not only the list.
                if e.keystroke.key == "escape" {
                    cx.stop_propagation();
                    return escape.update(cx, |d, cx| d.close(window, cx));
                }
                keys(e, window, cx)
            })
            .child(head)
            .child(body);
        Dialog::new(&self.state, "Commands").bare().width(px(576.)).child(inside)
    }
}
