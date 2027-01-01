//! What the combobox, the autocomplete and the command box have in common: lines under a field that is typed in.
use super::base::Give;
use crate::float::sheet;
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, Bounds, Context, Div, ElementId, Entity, Pixels, ScrollHandle, Stateful, Window, anchored, deferred, div, point, px};
use gpui_base::input::InputState;

/// Which line the keys are on, whether the list is open, and what was typed when it was looked at last.
#[derive(Default)]
pub(super) struct Typed {
    pub open: bool,
    pub at: usize,
    pub words: String,
    pub field: Bounds<Pixels>,
    pub scroll: ScrollHandle,
}
impl Typed {
    pub fn of(id: &ElementId, state: &Entity<InputState>, window: &mut Window, cx: &mut App) -> Entity<Self> {
        let now = state.read(cx).value().to_string();
        let typed = window.use_keyed_state((id.clone(), "typed"), cx, |_, _| Self { words: now.clone(), ..Self::default() });
        let focused = state.read(cx).presentation().focus_handle().is_focused(window);
        let (open, words) = {
            let t = typed.read(cx);
            (t.open, t.words.clone())
        };
        // Typing opens the list, on its first line. Going elsewhere closes it.
        if words != now {
            typed.update(cx, |t, _| {
                (t.words, t.open, t.at) = (now, focused, 0);
            });
        } else if open && !focused {
            typed.update(cx, |t, _| t.open = false);
        }
        typed
    }
    pub fn set(&mut self, open: bool, cx: &mut Context<Self>) {
        self.open = open;
        cx.notify();
    }
}
/// True when all words that were typed stand in the line, in any order and case.
pub(super) fn matches(line: &str, typed: &str) -> bool {
    let line = line.to_lowercase();
    typed.to_lowercase().split_whitespace().all(|word| line.contains(word))
}
/// The keys of the field, before the field itself sees them: up and down go along `count` lines, Enter takes one, Escape
/// closes the list.
pub(super) fn keys(
    typed: &Entity<Typed>,
    count: usize,
    take: Give<usize>,
) -> impl Fn(&gpui::KeyDownEvent, &mut Window, &mut App) + 'static {
    let typed = typed.clone();
    move |e, window, cx| {
        if e.keystroke.modifiers.modified() {
            return;
        }
        let (open, at) = {
            let t = typed.read(cx);
            (t.open, t.at)
        };
        let to = match e.keystroke.key.as_str() {
            "down" if !open => (true, 0),
            "down" if count > 0 => (true, (at + 1) % count),
            "up" if open && count > 0 => (true, (at + count - 1) % count),
            "escape" if open => (false, at),
            "enter" if open && count > 0 => {
                cx.stop_propagation();
                window.prevent_default();
                return take(&at.min(count - 1), window, cx);
            }
            _ => return,
        };
        cx.stop_propagation();
        window.prevent_default();
        typed.update(cx, |t, cx| {
            (t.open, t.at) = to;
            t.scroll.scroll_to_item(t.at);
            cx.notify();
        });
    }
}
/// The sheet of lines under the field, as wide as the field. A press in it does not take the keys out of the field.
pub(super) fn list(typed: &Entity<Typed>, t: &Theme, cx: &App) -> Stateful<Div> {
    let state = typed.read(cx);
    sheet(t)
        .id("options")
        .w(state.field.size.width.max(px(192.)))
        .max_h(px(288.))
        .overflow_y_scroll()
        .track_scroll(&state.scroll)
        .p(px(4.))
}
pub(super) fn under<L: IntoElement>(typed: &Entity<Typed>, list: L, cx: &App) -> impl IntoElement + use<L> {
    let field = typed.read(cx).field;
    let leave = typed.clone();
    deferred(
        anchored().position(point(field.left(), field.bottom() + px(6.))).snap_to_window_with_margin(px(8.)).child(
            div()
                .id("popup")
                .occlude()
                .on_mouse_down(gpui::MouseButton::Left, |_, window, cx| {
                    window.prevent_default();
                    cx.stop_propagation();
                })
                .on_mouse_down_out(move |e, _, cx| {
                    if !leave.read(cx).field.contains(&e.position) {
                        leave.update(cx, |t, cx| t.set(false, cx))
                    }
                })
                .child(list),
        ),
    )
    .with_priority(1)
}
/// One line of the list, under the pointer or the keys.
pub(super) fn line(typed: &Entity<Typed>, i: usize, at: bool, t: &Theme) -> Stateful<Div> {
    let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
    let typed = typed.clone();
    div()
        .id(i)
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .gap(px(10.))
        .min_h(m.h_item)
        .px(px(10.))
        .py(px(4.))
        .rounded(s.r_item)
        .line_height(m.fs_control * 1.4)
        .cursor_pointer()
        .when(at, |d| d.bg(c.accent).aria_active_descendant())
        .on_mouse_move(move |_, _, cx| {
            if typed.read(cx).at != i {
                typed.update(cx, |t, cx| {
                    t.at = i;
                    cx.notify();
                })
            }
        })
}
#[cfg(test)]
mod tests {
    use super::matches;
    #[test]
    fn every_word_has_to_be_there() {
        assert!(matches("Blue Harbor Lines", "lin blue"));
        assert!(matches("Anything", "  "));
        assert!(!matches("Blue Harbor Lines", "red"));
    }
}
