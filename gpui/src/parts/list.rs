use crate::skin::{Skin as _, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{
    AnyElement, App, Context, ElementId, Entity, FocusHandle, Focusable, Role, ScrollStrategy, SharedString,
    UniformListScrollHandle, Window, div, px, uniform_list,
};
use std::rc::Rc;

/// Which line of a [`List`] the keys are on, which one is chosen, and how far it is scrolled.
pub struct ListState {
    count: usize,
    at: usize,
    chosen: Option<usize>,
    focus: FocusHandle,
    scroll: UniformListScrollHandle,
}
impl ListState {
    pub fn new(count: usize, cx: &mut Context<Self>) -> Self {
        Self {
            count,
            at: 0,
            chosen: None,
            focus: cx.focus_handle().tab_stop(true),
            scroll: UniformListScrollHandle::new(),
        }
    }
    /// The number of lines is another one now, after a search for example.
    pub fn set_count(&mut self, count: usize, cx: &mut Context<Self>) {
        self.count = count;
        self.at = self.at.min(count.saturating_sub(1));
        self.chosen = self.chosen.filter(|i| *i < count);
        cx.notify();
    }
    /// Other lines now, those of the next page for example: back at the first one, and nothing is chosen.
    pub fn start(&mut self, count: usize, cx: &mut Context<Self>) {
        (self.count, self.at, self.chosen) = (count, 0, None);
        self.scroll.scroll_to_item(0, ScrollStrategy::Top);
        cx.notify();
    }
    pub fn chosen(&self) -> Option<usize> {
        self.chosen
    }
    pub fn choose(&mut self, line: Option<usize>, cx: &mut Context<Self>) {
        self.chosen = line.filter(|i| *i < self.count);
        if let Some(line) = self.chosen {
            self.go(line, cx);
        }
        cx.notify();
    }
    /// Where the keys are.
    pub fn at(&self) -> usize {
        self.at
    }
    pub(super) fn parts(&self) -> (usize, FocusHandle, UniformListScrollHandle) {
        (self.count, self.focus.clone(), self.scroll.clone())
    }
    /// The line of the keys, the chosen one, and whether the keys are here.
    pub(super) fn now(&self, window: &Window) -> (usize, Option<usize>, bool) {
        (self.at, self.chosen, self.focus.is_focused(window) && window.last_input_was_keyboard())
    }
    fn go(&mut self, line: usize, cx: &mut Context<Self>) {
        self.at = line.min(self.count.saturating_sub(1));
        self.scroll.scroll_to_item(self.at, ScrollStrategy::Nearest);
        cx.notify();
    }
    /// Lines that fit, for page up and page down.
    fn page(&self) -> usize {
        let s = self.scroll.0.borrow();
        let high = s.base_handle.bounds().size.height;
        s.last_item_size
            .map(|i| i.item.height)
            .filter(|h| *h > px(0.))
            .map_or(10, |h| ((high / h) as usize).max(2) - 1)
    }
    /// The line a key goes to, or `None` when the key is not for a list.
    fn step(&self, key: &str) -> Option<usize> {
        let last = self.count.checked_sub(1)?;
        Some(match key {
            "down" => (self.at + 1).min(last),
            "up" => self.at.saturating_sub(1),
            "home" => 0,
            "end" => last,
            "pagedown" => (self.at + self.page()).min(last),
            "pageup" => self.at.saturating_sub(self.page()),
            _ => return None,
        })
    }
}
impl Focusable for ListState {
    fn focus_handle(&self, _: &App) -> FocusHandle {
        self.focus.clone()
    }
}

/// What stands on one line of a [`List`].
pub struct ListLine {
    icon: Option<Icon>,
    label: SharedString,
    note: Option<SharedString>,
    end: Option<AnyElement>,
}
impl ListLine {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self { icon: None, label: label.into(), note: None, end: None }
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    /// Quiet words after the name.
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    /// Something at the end of the line, such as a badge.
    pub fn end(mut self, one: impl IntoElement) -> Self {
        self.end = Some(one.into_any_element());
        self
    }
}
type Line = Rc<dyn Fn(usize, &mut Window, &mut App) -> ListLine>;
type Choose = Rc<dyn Fn(usize, &mut Window, &mut App)>;

/// The keys that a list and a table have in common, and what chooses a line.
pub(super) fn go_with_keys(
    state: &Entity<ListState>,
    then: Option<Choose>,
) -> (impl Fn(&gpui::KeyDownEvent, &mut Window, &mut App) + 'static, Choose) {
    let choose: Choose = {
        let state = state.clone();
        Rc::new(move |i, window, cx| {
            state.update(cx, |s, cx| s.choose(Some(i), cx));
            if let Some(then) = &then {
                then(i, window, cx)
            }
        })
    };
    let (state, pick) = (state.clone(), choose.clone());
    let keys = move |e: &gpui::KeyDownEvent, window: &mut Window, cx: &mut App| {
        if e.keystroke.modifiers.modified() {
            return;
        }
        let key = e.keystroke.key.as_str();
        let (to, at, empty) = {
            let s = state.read(cx);
            (s.step(key), s.at, s.count == 0)
        };
        if let Some(to) = to {
            state.update(cx, |s, cx| s.go(to, cx));
        } else if matches!(key, "enter" | "space") && !empty {
            pick(at, window, cx);
        } else {
            return;
        }
        cx.stop_propagation();
    };
    (keys, choose)
}
/// Lines to go through with the keys: up, down, page up and down, home and end. Enter, space or the mouse chooses.
/// Give it a height, or room to grow in. More lines than fit come in numbered pages: put a [`crate::Pagination`] under it and
/// give the [`ListState`] only the lines of one page, with [`ListState::start`] when the page turns.
#[derive(IntoElement)]
pub struct List {
    state: Entity<ListState>,
    label: SharedString,
    line: Line,
    on_choose: Option<Choose>,
}
impl List {
    pub fn new(
        state: &Entity<ListState>,
        label: impl Into<SharedString>,
        line: impl Fn(usize, &mut Window, &mut App) -> ListLine + 'static,
    ) -> Self {
        Self { state: state.clone(), label: label.into(), line: Rc::new(line), on_choose: None }
    }
    pub fn on_choose(mut self, then: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_choose = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for List {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let id: ElementId = ("list", self.state.entity_id()).into();
        let (count, focus, scroll) = self.state.read(cx).parts();
        let ringed = focus.is_focused(window) && window.last_input_was_keyboard();
        let (keys, choose) = go_with_keys(&self.state, self.on_choose);
        let (state, line) = (self.state.clone(), self.line);
        let lines = uniform_list("lines", count, move |range, window, cx| {
            let t = Theme::of(cx);
            let (at, chosen, focused) = state.read(cx).now(window);
            range
                .map(|i| {
                    let one = line(i, window, cx);
                    row(one, i, count, focused && at == i, chosen == Some(i), &t, choose.clone())
                })
                .collect()
        })
        .track_scroll(&scroll)
        .size_full();
        div()
            .id(id)
            .role(Role::ListBox)
            .aria_label(self.label)
            .track_focus(&focus)
            .on_key_down(keys)
            .relative()
            .size_full()
            .min_h_0()
            .rounded(t.shape.r_item)
            .child(lines)
            // The line with the keys has a ring of its own. Only an empty list needs one round all of it.
            .when(ringed && count == 0, |d| d.child(ring(&t, t.shape.r_item, px(0.))))
    }
}
fn row(
    line: ListLine,
    i: usize,
    count: usize,
    at: bool,
    chosen: bool,
    t: &Theme,
    choose: Rc<dyn Fn(usize, &mut Window, &mut App)>,
) -> AnyElement {
    let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
    let over = c.accent;
    div()
        .id(i)
        .role(Role::ListBoxOption)
        .aria_selected(chosen)
        .aria_position_in_set(i)
        .aria_size_of_set(count)
        .relative()
        .flex()
        .items_center()
        .gap(px(10.))
        .w_full()
        .h(m.h_item)
        // The line for the keys takes two of the ten.
        .px(px(8.))
        .rounded(s.r_item)
        .text_size(m.fs_control)
        .line_height(m.fs_control * 1.4)
        .cursor_pointer()
        .line(px(2.), if at { c.ring } else { crate::colour::CLEAR })
        .when(chosen, |d| d.bg(c.accent).text_color(c.accent_foreground))
        .when(!chosen, |d| d.hover(move |d| d.bg(over.opacity(0.6))))
        .on_click(move |_, window, cx| choose(i, window, cx))
        .children(line.icon.map(|i| i.colour(c.muted_foreground)))
        .child(
            div()
                .flex_none()
                .whitespace_nowrap()
                .font_weight(gpui::FontWeight(if chosen { s.w_label } else { 500. }))
                .child(line.label),
        )
        .child(
            div()
                .flex_1()
                .min_w_0()
                .truncate()
                .text_size(m.fs_small)
                .text_color(c.muted_foreground)
                .children(line.note),
        )
        .children(line.end)
        .into_any_element()
}
