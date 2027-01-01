use super::show_kit::{Grip, ShowCard, bounds_of, follow, hand_of, take};
use crate::colour::mix;
use crate::draw::{drawing, turn};
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use crate::{Button, ButtonSize, ButtonVariant, Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FocusHandle, Role, SharedString, Window, div, px};
use gpui_base::ElementExt as _;
use std::collections::HashMap;
use std::rc::Rc;

/// The bin as it is drawn, and where its rim is in it.
const BIN: (f32, f32) = (124., 152.);
const RIM: f32 = 42.;
/// Air above the bin for a lid that stands open.
const AIR: f32 = 84.;
const GAP: f32 = 14.;
type Then = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;

/// Things one throws away by hand. The lid of the bin opens as you come near, what you let go falls in behind its front, and
/// the others close up. The last one can be taken out again. Every thing has a button as well, Delete works on it, and Ctrl+Z
/// takes it back.
#[derive(IntoElement)]
pub struct DragToBin {
    id: ElementId,
    label: SharedString,
    items: Vec<ShowCard>,
    cell: (f32, f32),
    empty: SharedString,
    on_remove: Option<Then>,
    on_restore: Option<Then>,
}
impl DragToBin {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, items: Vec<ShowCard>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            items,
            cell: (92., 92.),
            empty: "Nothing left".into(),
            on_remove: None,
            on_restore: None,
        }
    }
    /// Width and height of one, in pixels.
    pub fn cell(mut self, wide: f32, high: f32) -> Self {
        self.cell = (wide, high);
        self
    }
    pub fn empty(mut self, empty: impl Into<SharedString>) -> Self {
        self.empty = empty.into();
        self
    }
    /// It has fallen in.
    pub fn on_remove(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_remove = Some(Rc::new(then));
        self
    }
    pub fn on_restore(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_restore = Some(Rc::new(then));
        self
    }
}
/// How far the lid stands open for something this many pixels from the rim, 0 to 1.
fn lid_at(far: f32) -> f32 {
    (1. - (far - 90.) / 130.).clamp(0., 1.)
}
/// Where each of `n` things lies when `w` pixels are there: in rows, each row in the middle. And how many rows.
fn rows(n: usize, w: f32, (iw, ih): (f32, f32)) -> (usize, Vec<(f32, f32)>) {
    let cols = (((w + GAP) / (iw + GAP)).floor() as usize).max(1);
    let places = (0..n)
        .map(|i| {
            let row = i / cols;
            let here = cols.min(n - row * cols);
            let left = (w - (here as f32 * (iw + GAP) - GAP)) / 2.;
            (left + (i - row * cols) as f32 * (iw + GAP), row as f32 * (ih + GAP))
        })
        .collect();
    (n.div_ceil(cols), places)
}
#[derive(Clone, Copy, Debug, Default, PartialEq)]
enum Way {
    #[default]
    Lies,
    Over,
    Fall,
    In,
    Rise,
}
#[derive(Default)]
struct Bin {
    gone: Vec<SharedString>,
    ways: HashMap<SharedString, Way>,
    /// Where the keys go after something went or came back.
    next: Option<SharedString>,
}
fn bin(open: f32, press: f32, front: bool, ink: gpui::Hsla, ground: gpui::Hsla) -> impl IntoElement {
    drawing(move |pen| {
        let (w, h) = pen.size();
        // Squashed about its foot when something lands in it.
        let squash = move |(x, y): (f32, f32)| {
            (w / 2. + (x - BIN.0 / 2.) * (1. + press * 0.05), h - (BIN.1 - y) * (1. - press * 0.07))
        };
        let map = |points: &[(f32, f32)]| -> Vec<(f32, f32)> { points.iter().map(|p| squash(*p)).collect() };
        let curve = |cx: f32, cy: f32, rx: f32, ry: f32, from: f32, to: f32| -> Vec<(f32, f32)> {
            (0..=24)
                .map(|i| {
                    let a = (from + (to - from) * i as f32 / 24.).to_radians();
                    (cx + rx * a.cos(), cy + ry * a.sin())
                })
                .collect()
        };
        if !front {
            pen.fill(&map(&curve(62., 42., 46., 9., 0., 360.)), crate::colour::hex(0x17131c));
            return;
        }
        let body = mix(ground, ink, 0.62);
        let dark = mix(ground, ink, 0.82);
        let mut shape = curve(62., 42., 46., 9., 180., 0.);
        shape.extend([(101., 142.), (97., 148.), (92., 150.), (32., 150.), (27., 148.), (23., 142.)]);
        pen.fill(&map(&shape), body);
        for (a, b) in [((40., 72.), (43., 134.)), ((62., 74.), (62., 136.)), ((84., 72.), (81., 134.))] {
            pen.line(&map(&[a, b]), 4., dark);
        }
        pen.line(&map(&curve(62., 47., 45., 9., 180., 0.)), 5., dark);
        // The lid turns on its hinge at the right.
        let hinge = |p: (f32, f32)| squash(turn(p, (110., 40.), open * 104.));
        let handle: Vec<_> =
            [(50., 25.), (50., 20.), (55., 16.), (69., 16.), (74., 20.), (74., 25.)].iter().map(|p| hinge(*p)).collect();
        pen.line(&handle, 5., dark);
        let mut lid = vec![(11., 40.), (18., 30.), (34., 26.), (62., 24.), (90., 26.), (106., 30.), (113., 40.), (112., 45.)];
        lid.extend(curve(62., 45.5, 46., 12., 0., 180.));
        let lid: Vec<_> = lid.iter().map(|p| hinge(*p)).collect();
        pen.fill(&lid, dark);
    })
    .w(px(BIN.0 + 40.))
    .h(px(BIN.1 + AIR))
}
impl RenderOnce for DragToBin {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let (at_box, keep) = bounds_of(self.id.clone(), window, cx);
        let width = if at_box.size.width > px(0.) { f32::from(at_box.size.width) } else { 640. };
        let (iw, ih) = self.cell;
        let state = window.use_keyed_state((self.id.clone(), "bin"), cx, |_, _| Bin::default());
        let hand = hand_of(self.id.clone(), window, cx);
        let grip = hand.read(cx).grip;
        let taken = hand.read(cx).what;
        let calm = cx.reduce_motion();
        let gone = state.read(cx).gone.clone();
        let left: Vec<usize> = (0..self.items.len()).filter(|i| !gone.contains(&self.items[*i].id)).collect();
        let (_, places) = rows(left.len(), width, self.cell);
        let high = rows(self.items.len(), width, self.cell).0 as f32 * (ih + GAP) + AIR;
        let rim = (width / 2., high + RIM);
        let small = (74. / iw.hypot(ih) + 0.12).min(0.62);
        let over = (rim.0 - iw / 2., rim.1 - ih / 2. - ih * small / 2. - 16.);
        let inside = (over.0, rim.1 - ih / 2. + ih * small / 2. + 24.);
        let key = |name: &'static str, item: &ShowCard| {
            ElementId::from((ElementId::from((self.id.clone(), name)), item.id.clone()))
        };
        let focus: Vec<(FocusHandle, bool)> = self.items.iter().map(|i| focus_of(&key("focus", i), window, cx)).collect();
        if let Some(next) = state.update(cx, |s, _| s.next.take())
            && let Some(i) = self.items.iter().position(|i| i.id == next)
        {
            focus[i].0.focus(window, cx);
        }
        let throw: Rc<dyn Fn(usize, &mut Window, &mut App)> = {
            let state = state.clone();
            let ids: Vec<SharedString> = self.items.iter().map(|i| i.id.clone()).collect();
            let order: Vec<usize> = left.clone();
            Rc::new(move |i, _, cx| {
                state.update(cx, |s, cx| {
                    let id = ids[i].clone();
                    if s.gone.contains(&id) {
                        return;
                    }
                    let at = order.iter().position(|o| *o == i);
                    s.next = at
                        .and_then(|at| order.get(at + 1).or_else(|| at.checked_sub(1).and_then(|a| order.get(a))))
                        .map(|o| ids[*o].clone());
                    s.gone.push(id);
                    cx.notify();
                })
            })
        };
        let back: Rc<dyn Fn(&mut Window, &mut App)> = {
            let (state, then) = (state.clone(), self.on_restore.clone());
            Rc::new(move |window, cx| {
                let id = state.update(cx, |s, cx| {
                    let id = s.gone.pop();
                    if s.gone.is_empty() {
                        s.next = id.clone();
                    }
                    cx.notify();
                    id
                });
                if let (Some(id), Some(then)) = (id, &then) {
                    then(&id, window, cx)
                }
            })
        };
        // How near the held one is decides how far the lid stands open.
        let mut lid: f32 = 0.;
        let mut things = vec![];
        let mut falling = vec![];
        let mut held_ones = vec![];
        for (i, item) in self.items.iter().enumerate() {
            let place = left.iter().position(|l| *l == i);
            let home = place.map(|p| places[p]);
            let mut way = state.read(cx).ways.get(&item.id).copied().unwrap_or_default();
            let away = place.is_none();
            let held = grip.filter(|g| g.moved && taken == i && !away && way == Way::Lies);
            if away && matches!(way, Way::Lies | Way::Rise) {
                way = if calm { Way::In } else { Way::Over };
                if calm && let Some(then) = &self.on_remove {
                    let (then, id) = (then.clone(), item.id.clone());
                    window.defer(cx, move |window, cx| then(&id, window, cx));
                }
            } else if !away && matches!(way, Way::Over | Way::Fall | Way::In) {
                way = if calm { Way::Lies } else { Way::Rise };
                if way == Way::Lies
                    && let Some(home) = home
                {
                    hold(key("x", item), home.0, 0., window, cx);
                    hold(key("y", item), home.1, 0., window, cx);
                    hold(key("s", item), 1., 0., window, cx);
                }
            }
            let (x, y, scale);
            if let Some(g) = held {
                let from = home.unwrap_or_default();
                (x, y, scale) = (from.0 + g.by().0, from.1 + g.by().1, 1.05);
                hold(key("x", item), x, 0., window, cx);
                hold(key("y", item), y, 0., window, cx);
                hold(key("s", item), scale, 0., window, cx);
                lid = lid.max(lid_at((x + iw / 2. - rim.0).hypot(y + ih / 2. - rim.1)));
            } else {
                let (to, stiff) = match way {
                    Way::Lies => {
                        let home = home.unwrap_or_default();
                        ((home.0, home.1, 1.), 260.)
                    }
                    Way::Over => ((over.0, over.1, small), 190.),
                    Way::Fall | Way::In => ((inside.0, inside.1, small), 130.),
                    Way::Rise => ((over.0, over.1 - 8., 1.), 170.),
                };
                x = spring(key("x", item), to.0, stiff, 0.5, window, cx);
                y = spring(key("y", item), to.1, stiff, 0.5, window, cx);
                scale = spring(key("s", item), to.2, stiff, 0.003, window, cx);
            }
            match way {
                Way::Over if (x - over.0).hypot(y - over.1) < 9. => way = Way::Fall,
                Way::Fall if y > inside.1 - 7. => {
                    way = Way::In;
                    hold(ElementId::from((self.id.clone(), "press")), 1., 0., window, cx);
                    if let Some(then) = &self.on_remove {
                        let (then, id) = (then.clone(), item.id.clone());
                        window.defer(cx, move |window, cx| then(&id, window, cx));
                    }
                }
                Way::Rise if y < over.1 + 6. => way = Way::Lies,
                _ => {}
            }
            if matches!(way, Way::Over | Way::Fall | Way::Rise) {
                lid = 1.;
                window.request_animation_frame();
            }
            if state.read(cx).ways.get(&item.id).copied().unwrap_or_default() != way {
                let id = item.id.clone();
                state.update(cx, |s, _| {
                    s.ways.insert(id, way);
                });
            }
            if way == Way::In {
                continue;
            }
            let (w, h) = (iw * scale, ih * scale);
            let (handle, ringed) = focus[i].clone();
            let (press, keys) = (throw.clone(), throw.clone());
            let group: SharedString = format!("thing-{i}").into();
            let resting = way == Way::Lies && held.is_none();
            let thing = div()
                .id(key("thing", item))
                .group(group.clone())
                .absolute()
                .left(px(x + (iw - w) / 2.))
                .top(px(y + (ih - h) / 2.))
                .w(px(w))
                .h(px(h))
                .when(place.is_some(), |d| d.cursor_grab())
                .child((item.face)(gpui::size(px(w), px(h)), px(4.)))
                .when(place.is_some(), |d| {
                    d.child(
                        div()
                            .id(key("throw", item))
                            .role(Role::Button)
                            .aria_label(format!("Throw {} away", item.name))
                            .track_focus(&handle.tab_stop(true))
                            .absolute()
                            .top(px(-8.))
                            .right(px(-8.))
                            .size(px(28.))
                            .flex()
                            .items_center()
                            .justify_center()
                            .rounded_full()
                            .bg(c.foreground)
                            .text_color(c.background)
                            .cursor_pointer()
                            .child(Icon::X.size(px(16.)))
                            // Seen under the pointer and with the keys.
                            .when(!ringed, |d| d.opacity(0.))
                            .when(resting, |d| d.group_hover(group, |d| d.opacity(1.)))
                            .when(ringed, |d| d.child(ring(&t, px(14.), px(1.))))
                            .on_mouse_down(gpui::MouseButton::Left, |_, _, cx| cx.stop_propagation())
                            .on_click(move |_, window, cx| press(i, window, cx))
                            .on_key_down(move |e, window, cx| {
                                if matches!(e.keystroke.key.as_str(), "delete" | "backspace") {
                                    cx.stop_propagation();
                                    keys(i, window, cx)
                                }
                            }),
                    )
                });
            let thing = if resting && place.is_some() { take(thing, &hand, i) } else { thing };
            match way {
                Way::Fall => falling.push(thing),
                Way::Lies if held.is_none() => things.push(thing),
                _ => held_ones.push(thing),
            }
        }
        let open = spring((self.id.clone(), "lid"), lid, 230., 0.005, window, cx);
        let press = spring((self.id.clone(), "press"), 0_f32, 400., 0.01, window, cx);
        let let_go = {
            let throw = throw.clone();
            let places = places.clone();
            let left = left.clone();
            move |i: usize, g: &Grip, window: &mut Window, cx: &mut App| {
                let Some(at) = left.iter().position(|l| *l == i) else { return };
                if !g.moved {
                    return;
                }
                let home = places[at];
                let x = home.0 + g.by().0 + iw / 2. + g.speed.0 * 0.12 - rim.0;
                let y = home.1 + g.by().1 + ih / 2. + g.speed.1 * 0.12 - rim.1;
                if x.abs() < 95. && y > -110. {
                    throw(i, window, cx)
                }
            }
        };
        let last = gone.last().and_then(|id| self.items.iter().find(|i| i.id == *id)).map(|i| i.name.clone());
        let words: SharedString = match &last {
            None => format!("{} to sort", left.len()).into(),
            Some(name) => format!("{name} is in the bin. {} left.", left.len()).into(),
        };
        let place_bin = || div().absolute().left(px(rim.0 - BIN.0 / 2. - 20.)).top(px(high - AIR));
        let (ink, ground) = (c.foreground, c.background);
        let (key_back, button_back) = (back.clone(), back);
        div()
            .id(self.id.clone())
            .role(Role::Group)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .items_center()
            .gap(px(12.))
            .w_full()
            .on_prepaint(keep)
            .on_key_down(move |e, window, cx| {
                let keys = &e.keystroke;
                if keys.key == "z" && (keys.modifiers.control || keys.modifiers.platform) {
                    cx.stop_propagation();
                    key_back(window, cx)
                }
            })
            .child(
                div()
                    .relative()
                    .w_full()
                    .h(px(high + BIN.1))
                    .when(left.is_empty(), |d| {
                        d.child(
                            div()
                                .absolute()
                                .top_0()
                                .left_0()
                                .right_0()
                                .h(px(high - AIR))
                                .flex()
                                .items_center()
                                .justify_center()
                                .text_color(c.muted_foreground)
                                .child(self.empty),
                        )
                    })
                    .children(things)
                    .child(place_bin().child(bin(0., press, false, ink, ground)))
                    .children(falling)
                    .child(place_bin().child(bin(open, press, true, ink, ground)))
                    .children(held_ones)
                    .child(follow(&hand, let_go)),
            )
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_center()
                    .gap(px(12.))
                    .min_h(px(44.))
                    .child(div().text_size(m.fs_small).text_color(c.muted_foreground).child(words))
                    .when(last.is_some(), |d| {
                        d.child(
                            Button::new((self.id, "back"), "Take it back")
                                .size(ButtonSize::Small)
                                .variant(ButtonVariant::Outline)
                                .icon(Icon::ArrowBackUp)
                                .on_click(move |_, window, cx| button_back(window, cx)),
                        )
                    }),
            )
    }
}

#[cfg(test)]
mod tests {
    use super::{lid_at, rows};
    #[test]
    fn rows_stand_in_the_middle() {
        let (n, places) = rows(3, 206., (92., 92.));
        assert_eq!((n, places[0].0, places[2]), (2, 4., (57., 106.)));
        assert_eq!((lid_at(50.), lid_at(300.)), (1., 0.));
    }
}
