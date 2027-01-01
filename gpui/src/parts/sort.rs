//! Putting things in order, by hand or with the keys: what the sortable list, the board and the grid of tiles share.
use crate::skin::focus_of;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{
    AnyElement, App, Div, DragMoveEvent, ElementId, Entity, FontWeight, MouseButton, Role, SharedString, Stateful, Window,
    div, px,
};
use std::rc::Rc;

/// What stands in which lane, from top to bottom.
pub type Lanes = Vec<Vec<SharedString>>;
/// `id` moved to place `to` of lane `lane`.
pub(super) fn moved(lanes: &[Vec<SharedString>], id: &str, lane: usize, to: usize) -> Lanes {
    let mut next = lanes.to_vec();
    if lane >= next.len() || !next.iter().any(|l| l.iter().any(|one| one.as_ref() == id)) {
        return next;
    }
    let mut taken = None;
    for l in &mut next {
        if let Some(i) = l.iter().position(|one| one.as_ref() == id) {
            taken = Some(l.remove(i));
        }
    }
    if let Some(taken) = taken {
        let to = to.min(next[lane].len());
        next[lane].insert(to, taken);
    }
    next
}
pub(super) fn place_of(lanes: &[Vec<SharedString>], id: &str) -> Option<(usize, usize)> {
    lanes.iter().enumerate().find_map(|(l, ids)| ids.iter().position(|one| one.as_ref() == id).map(|i| (l, i)))
}
/// Where a held thing goes with a key. Up and down move in the lane, left and right change the lane. In a grid, whose
/// lane is one, left and right move by one and up and down by a row. `takes` says whether a lane has room.
pub(super) fn step(
    lanes: &[Vec<SharedString>],
    id: &str,
    key: &str,
    grid: Option<usize>,
    takes: impl Fn(usize) -> bool,
) -> Option<Lanes> {
    let (lane, i) = place_of(lanes, id)?;
    let last = lanes[lane].len() - 1;
    let (to_lane, to) = match (key, grid) {
        ("up", None) => (lane, i.checked_sub(1)?),
        ("down", None) => (lane, (i < last).then_some(i + 1)?),
        ("left", Some(_)) => (lane, i.checked_sub(1)?),
        ("right", Some(_)) => (lane, (i < last).then_some(i + 1)?),
        ("up", Some(wide)) => (lane, i.checked_sub(wide)?),
        ("down", Some(wide)) => (lane, (i < last).then_some((i + wide).min(last))?),
        ("left", None) => ((0..lane).rev().find(|l| takes(*l))?, i),
        ("right", None) => ((lane + 1..lanes.len()).find(|l| takes(*l))?, i),
        ("home", _) => (lane, 0),
        ("end", _) => (lane, last),
        _ => return None,
    };
    Some(moved(lanes, id, to_lane, to))
}
/// Who is carried by the keys, and how it all stood before, for Escape.
#[derive(Default)]
pub(super) struct Held {
    pub id: Option<SharedString>,
    before: Lanes,
    said: SharedString,
}
/// What is dragged: from which part, which one and what it is called.
#[derive(Clone)]
pub(super) struct Carried {
    part: ElementId,
    pub id: SharedString,
    name: SharedString,
}
struct Ghost(SharedString);
impl gpui::Render for Ghost {
    fn render(&mut self, _: &mut Window, cx: &mut gpui::Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        div()
            .px(px(12.))
            .py(px(8.))
            .rounded(t.shape.r_control.min(px(14.)))
            .border_1()
            .border_color(c.edge)
            .bg(c.popover)
            .text_color(c.popover_foreground)
            .text_size(t.metrics.fs_control)
            .font_weight(FontWeight::SEMIBOLD)
            .shadow(t.shape.sh_pop.clone())
            .child(self.0.clone())
    }
}
pub(super) type Reorder = Rc<dyn Fn(&Lanes, &mut Window, &mut App)>;
/// One part that is put in order.
#[derive(Clone)]
pub(super) struct Sort {
    pub part: ElementId,
    pub lanes: Rc<Lanes>,
    pub held: Entity<Held>,
    pub names: Rc<Vec<(SharedString, SharedString)>>,
    pub grid: Option<usize>,
    /// The most each lane takes.
    pub limits: Rc<Vec<Option<usize>>>,
    pub then: Option<Reorder>,
}
impl Sort {
    pub fn held(part: &ElementId, window: &mut Window, cx: &mut App) -> Entity<Held> {
        window.use_keyed_state((part.clone(), "held"), cx, |_, _| Held::default())
    }
    fn name(&self, id: &str) -> SharedString {
        self.names.iter().find(|n| n.0.as_ref() == id).map_or_else(|| id.to_string().into(), |n| n.1.clone())
    }
    /// A lane takes another one while it has room, and what is in it already may move about.
    fn takes(&self, lane: usize, id: &str) -> bool {
        match self.limits.get(lane).copied().flatten() {
            Some(most) => self.lanes[lane].iter().any(|one| one.as_ref() == id) || self.lanes[lane].len() < most,
            None => true,
        }
    }
    fn give(&self, next: Lanes, window: &mut Window, cx: &mut App) {
        if next != *self.lanes
            && let Some(then) = &self.then
        {
            then(&next, window, cx)
        }
    }
    /// The grip of one: pick it up with space, move it with the arrows, put it down with space, take it back with Escape.
    pub fn grip(&self, id: &SharedString, window: &mut Window, cx: &mut App) -> Stateful<Div> {
        let t = Theme::of(cx);
        let c = &t.colours;
        let key: ElementId = (ElementId::from((self.part.clone(), "grip")), id.clone()).into();
        let (focus, ringed) = focus_of(&key, window, cx);
        let on = self.held.read(cx).id.as_ref() == Some(id);
        let name = self.name(id);
        let (this, id) = (self.clone(), id.clone());
        let (over, ink, ring) = (c.accent, c.foreground, c.ring);
        div()
            .id(key)
            .role(Role::Button)
            .aria_label(SharedString::from(format!("Move {name}")))
            .aria_selected(on)
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .w(px(24.))
            .h(px(28.))
            .rounded(t.shape.r_item)
            .border_2()
            .border_color(if ringed || on { ring } else { gpui::transparent_black() })
            .cursor_grab()
            .text_color(c.muted_foreground)
            .hover(move |d| d.bg(over).text_color(ink))
            .child(Icon::GripVertical.size(px(16.)))
            .when(self.then.is_some(), |d| {
                d.track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                    let key = e.keystroke.key.as_str();
                    let name = this.name(&id);
                    let carried = this.held.read(cx).id.as_ref() == Some(&id);
                    match key {
                        "space" | "enter" => {
                            let lanes = (*this.lanes).clone();
                            this.held.update(cx, |h, cx| {
                                h.said = format!("{name} {}", if carried { "put down" } else { "picked up" }).into();
                                (h.id, h.before) = if carried { (None, vec![]) } else { (Some(id.clone()), lanes) };
                                cx.notify();
                            });
                        }
                        "escape" if carried => {
                            let before = this.held.update(cx, |h, cx| {
                                h.id = None;
                                h.said = format!("{name} is back where it was").into();
                                cx.notify();
                                std::mem::take(&mut h.before)
                            });
                            this.give(before, window, cx);
                        }
                        "up" | "down" | "left" | "right" | "home" | "end" if carried => {
                            if let Some(next) = step(&this.lanes, &id, key, this.grid, |l| this.takes(l, &id)) {
                                if let Some((lane, i)) = place_of(&next, &id) {
                                    this.held.update(cx, |h, cx| {
                                        h.said = format!("{name}, place {} of {}", i + 1, next[lane].len()).into();
                                        cx.notify();
                                    });
                                }
                                this.give(next, window, cx);
                            }
                        }
                        _ => return,
                    }
                    cx.stop_propagation();
                    window.prevent_default();
                })
            })
    }
    /// Makes `one` the thing at `lane` and `i`: it can be dragged, and what is dragged over it takes its place.
    pub fn item(&self, one: Stateful<Div>, id: &SharedString, lane: usize, i: usize, upright: bool) -> Stateful<Div> {
        if self.then.is_none() {
            return one;
        }
        let this = self.clone();
        let carried = Carried { part: self.part.clone(), id: id.clone(), name: self.name(id) };
        one.cursor_grab()
            .on_mouse_down(MouseButton::Left, |_, window, _| window.prevent_default())
            .on_drag(carried, |carried, _, _, cx| cx.new(|_| Ghost(carried.name.clone())))
            .on_drag_move::<Carried>(move |e: &DragMoveEvent<Carried>, window, cx| {
                let drag = e.drag(cx).clone();
                if drag.part != this.part || !e.bounds.contains(&e.event.position) || !this.takes(lane, &drag.id) {
                    return;
                }
                let Some((from, at)) = place_of(&this.lanes, &drag.id) else { return };
                if from == lane && at == i {
                    return;
                }
                // Past the middle only, so two of unlike size do not swap back and forth.
                if from == lane {
                    let middle = e.bounds.center();
                    let (now, mid) = if upright { (e.event.position.y, middle.y) } else { (e.event.position.x, middle.x) };
                    if (i > at && now < mid) || (i < at && now > mid) {
                        return;
                    }
                }
                this.give(moved(&this.lanes, &drag.id, lane, i), window, cx);
            })
    }
    /// Lets an empty lane, or the room under its last thing, take what is dragged there.
    pub fn lane(&self, one: Stateful<Div>, lane: usize) -> Stateful<Div> {
        let this = self.clone();
        one.on_drag_move::<Carried>(move |e: &DragMoveEvent<Carried>, window, cx| {
            let drag = e.drag(cx).clone();
            if drag.part != this.part || !e.bounds.contains(&e.event.position) || !this.takes(lane, &drag.id) {
                return;
            }
            if place_of(&this.lanes, &drag.id).is_some_and(|(from, _)| from != lane) {
                this.give(moved(&this.lanes, &drag.id, lane, this.lanes[lane].len()), window, cx);
            }
        })
    }
    /// What happened, for those who do not see it.
    pub fn said(&self, cx: &App) -> AnyElement {
        div()
            .id((self.part.clone(), "said"))
            .role(Role::Status)
            .aria_label(self.held.read(cx).said.clone())
            .into_any_element()
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    fn lanes(of: &[&str]) -> Lanes {
        of.iter().map(|l| l.chars().map(|c| c.to_string().into()).collect()).collect()
    }
    #[test]
    fn nothing_is_lost_and_nothing_doubles() {
        let now = lanes(&["abc", "d", ""]);
        assert_eq!(moved(&now, "a", 0, 2), lanes(&["bca", "d", ""]));
        assert_eq!(moved(&now, "b", 2, 9), lanes(&["ac", "d", "b"]));
        assert_eq!(moved(&now, "x", 1, 0), now);
        assert_eq!(moved(&now, "a", 7, 0), now);
        assert_eq!(step(&now, "a", "up", None, |_| true), None);
        assert_eq!(step(&now, "c", "right", None, |l| l != 1), Some(lanes(&["ab", "d", "c"])));
        assert_eq!(step(&lanes(&["abcde"]), "a", "down", Some(2), |_| true), Some(lanes(&["bcade"])));
    }
}
