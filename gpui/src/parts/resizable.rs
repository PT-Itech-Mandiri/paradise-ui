use super::base::Give;
use crate::skin::focus_of;
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, Bounds, ElementId, Empty, MouseButton, Pixels, Role, SharedString, Window, div, px, relative};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// One panel of a [`Resizable`]. Sizes are per cent of the whole.
pub struct ResizablePanel {
    size: Option<f32>,
    min: f32,
    max: f32,
    content: Vec<AnyElement>,
}
impl ResizablePanel {
    pub fn new() -> Self {
        Self { size: None, min: 10., max: 100., content: vec![] }
    }
    /// How wide, or high, it starts. Without it, an even share of what is left.
    pub fn size(mut self, per_cent: f32) -> Self {
        self.size = Some(per_cent);
        self
    }
    pub fn min(mut self, per_cent: f32) -> Self {
        self.min = per_cent;
        self
    }
    pub fn max(mut self, per_cent: f32) -> Self {
        self.max = per_cent;
        self
    }
}
impl Default for ResizablePanel {
    fn default() -> Self {
        Self::new()
    }
}
impl ParentElement for ResizablePanel {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.content.extend(more);
    }
}
/// The border after panel `at` goes `by` per cent on: one side grows by what the other gives, within what both allow.
fn pulled(sizes: &[f32], ends: &[(f32, f32)], at: usize, by: f32) -> Vec<f32> {
    let (a, b) = (sizes[at], sizes[at + 1]);
    let least = (ends[at].0 - a).max(b - ends[at + 1].1);
    let most = (ends[at].1 - a).min(b - ends[at + 1].0);
    let mut next = sizes.to_vec();
    if least <= most {
        let by = by.clamp(least, most);
        (next[at], next[at + 1]) = (a + by, b - by);
    }
    next
}
#[derive(Default)]
struct Sizes {
    sizes: Vec<f32>,
    room: Bounds<Pixels>,
}
#[derive(Clone)]
struct Pulled(ElementId, usize);
/// Panels whose borders can be pulled, by hand or with the arrow keys. Give it a height.
#[derive(IntoElement)]
pub struct Resizable {
    id: ElementId,
    down: bool,
    panels: Vec<ResizablePanel>,
    on_change: Option<Give<Vec<f32>>>,
}
impl Resizable {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), down: false, panels: vec![], on_change: None }
    }
    /// One over another, not side by side.
    pub fn vertical(mut self) -> Self {
        self.down = true;
        self
    }
    pub fn panel(mut self, panel: ResizablePanel) -> Self {
        self.panels.push(panel);
        self
    }
    /// The sizes in per cent, after each change.
    pub fn on_change(mut self, then: impl Fn(&Vec<f32>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Resizable {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let count = self.panels.len();
        let given: f32 = self.panels.iter().filter_map(|p| p.size).sum();
        let open = self.panels.iter().filter(|p| p.size.is_none()).count().max(1);
        let first: Vec<f32> =
            self.panels.iter().map(|p| p.size.unwrap_or((100. - given).max(0.) / open as f32)).collect();
        let state = window.use_keyed_state((self.id.clone(), "sizes"), cx, |_, _| Sizes::default());
        if state.read(cx).sizes.len() != count {
            state.update(cx, |s, _| s.sizes = first);
        }
        let sizes = state.read(cx).sizes.clone();
        let ends: Rc<Vec<(f32, f32)>> = Rc::new(self.panels.iter().map(|p| (p.min, p.max)).collect());
        let down = self.down;
        let pull: Rc<dyn Fn(usize, f32, &mut Window, &mut App)> = {
            let (state, then) = (state.clone(), self.on_change);
            Rc::new(move |at, by, window, cx| {
                let next = pulled(&state.read(cx).sizes, &ends, at, by);
                if next == state.read(cx).sizes {
                    return;
                }
                state.update(cx, |s, cx| {
                    s.sizes = next.clone();
                    cx.notify();
                });
                if let Some(then) = &then {
                    then(&next, window, cx)
                }
            })
        };
        let mut row = vec![];
        for (i, panel) in self.panels.into_iter().enumerate() {
            let size = sizes.get(i).copied().unwrap_or(0.);
            row.push(
                div()
                    .flex()
                    .flex_col()
                    .flex_shrink(1.)
                    .flex_basis(relative(size / 100.))
                    .min_w_0()
                    .min_h_0()
                    .overflow_hidden()
                    .children(panel.content)
                    .into_any_element(),
            );
            if i + 1 == count {
                break;
            }
            let key: ElementId = (self.id.clone(), SharedString::from(format!("handle-{i}"))).into();
            let (focus, ringed) = focus_of(&key, window, cx);
            let lit = c.primary;
            let bar = div()
                .flex_none()
                .rounded_full()
                .bg(if ringed { lit } else { c.input })
                .map(|d| if down { d.w(px(32.)).h(px(4.)) } else { d.h(px(32.)).w(px(4.)) })
                .group_hover("resize-handle", move |d| d.bg(lit))
                .when(ringed, |d| d.border_1().border_color(c.ring));
            let (press, drag_id, id) = (focus.clone(), self.id.clone(), self.id.clone());
            let (keys, drag) = (pull.clone(), pull.clone());
            let at = state.clone();
            // A line of one pixel, and room to take hold of on both sides of it.
            let grab = div()
                .id(key)
                .role(Role::Splitter)
                .aria_label(SharedString::from(format!("Resize, {} per cent", size.round())))
                .track_focus(&focus.tab_stop(true))
                .group("resize-handle")
                .absolute()
                .flex()
                .items_center()
                .justify_center()
                .map(|d| {
                    if down {
                        d.left_0().right_0().top(px(-8.)).h(px(17.)).cursor_row_resize()
                    } else {
                        d.top_0().bottom_0().left(px(-8.)).w(px(17.)).cursor_col_resize()
                    }
                })
                .child(bar)
                .on_mouse_down(MouseButton::Left, move |_, window, cx| {
                    window.prevent_default();
                    press.focus(window, cx)
                })
                .on_drag(Pulled(drag_id, i), |_, _, _, cx| cx.new(|_| Empty))
                .on_drag_move::<Pulled>(move |e, window, cx| {
                    let held = e.drag(cx).clone();
                    if held.0 != id || held.1 != i {
                        return;
                    }
                    let (room, now) = {
                        let s = at.read(cx);
                        (s.room, s.sizes[..=i].iter().sum::<f32>())
                    };
                    let share = if down {
                        (e.event.position.y - room.top()) / room.size.height
                    } else {
                        (e.event.position.x - room.left()) / room.size.width
                    };
                    drag(i, share * 100. - now, window, cx)
                })
                .on_key_down(move |e, window, cx| {
                    let by = match (e.keystroke.key.as_str(), down) {
                        ("left", false) | ("up", true) => -5.,
                        ("right", false) | ("down", true) => 5.,
                        ("home", _) => -100.,
                        ("end", _) => 100.,
                        _ => return,
                    };
                    cx.stop_propagation();
                    keys(i, by, window, cx)
                });
            row.push(
                div()
                    .relative()
                    .flex_none()
                    .bg(c.border)
                    .map(|d| if down { d.h(px(1.)).w_full() } else { d.w(px(1.)).h_full() })
                    .child(gpui::deferred(grab))
                    .into_any_element(),
            );
        }
        div()
            .flex()
            .size_full()
            .when(down, |d| d.flex_col())
            .children(row)
            .on_prepaint(move |b, _, cx| state.update(cx, |s, _| s.room = b))
    }
}
#[cfg(test)]
mod tests {
    use super::pulled;
    #[test]
    fn what_one_grows_the_other_gives() {
        let ends = [(20., 70.), (30., 100.)];
        assert_eq!(pulled(&[50., 50.], &ends, 0, 5.), [55., 45.]);
        assert_eq!(pulled(&[50., 50.], &ends, 0, 100.), [70., 30.]);
        assert_eq!(pulled(&[50., 50.], &ends, 0, -100.), [20., 80.]);
    }
}
