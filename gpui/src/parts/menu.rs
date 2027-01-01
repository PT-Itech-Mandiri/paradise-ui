use crate::float::{KEYS, LINES, Open, Place, float, sheet};
use crate::parts::button::Opens;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{
    AnyElement, App, Div, ElementId, Entity, FontWeight, Hsla, MouseButton, Point, Role, SharedString, Stateful, Toggled, Window,
    anchored, deferred, div, px,
};
use gpui_base::ElementExt as _;
use gpui_base::actions::{Cancel, Confirm, SelectDown, SelectUp};
use std::rc::Rc;

type Then = Rc<dyn Fn(&mut Window, &mut App)>;
#[derive(Clone, Copy, PartialEq)]
enum Kind {
    Plain,
    Check(bool),
    Choice(bool),
}
/// One line of a [`Menu`].
#[derive(Clone)]
pub struct MenuItem {
    label: SharedString,
    kind: Kind,
    icon: Option<Icon>,
    keys: Option<SharedString>,
    danger: bool,
    disabled: bool,
    then: Option<Then>,
}
impl MenuItem {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self { label: label.into(), kind: Kind::Plain, icon: None, keys: None, danger: false, disabled: false, then: None }
    }
    /// Something that is on or off.
    pub fn check(label: impl Into<SharedString>, on: bool) -> Self {
        Self { kind: Kind::Check(on), ..Self::new(label) }
    }
    /// One of a few, of which one is chosen.
    pub fn choice(label: impl Into<SharedString>, chosen: bool) -> Self {
        Self { kind: Kind::Choice(chosen), ..Self::new(label) }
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
    /// Red, for what cannot be taken back.
    pub fn danger(mut self) -> Self {
        self.danger = true;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_click(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.then = Some(Rc::new(then));
        self
    }
}
enum Part {
    Item(MenuItem),
    Label(SharedString),
    Line,
}
/// What can be done with something. The arrow keys, home, end and the first letters go through it.
#[derive(IntoElement)]
pub struct Menu<T: Opens + 'static> {
    id: ElementId,
    trigger: T,
    place: Place,
    parts: Vec<Part>,
}
impl<T: Opens + 'static> Menu<T> {
    /// `trigger` is the button that opens it: `Menu::new("more", IconButton::new("more-button", Icon::Dots, "More"))`.
    pub fn new(id: impl Into<ElementId>, trigger: T) -> Self {
        Self { id: id.into(), trigger, place: Place::Below, parts: vec![] }
    }
    pub fn item(mut self, item: MenuItem) -> Self {
        self.parts.push(Part::Item(item));
        self
    }
    /// The name of the items under it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.parts.push(Part::Label(label.into()));
        self
    }
    /// A line between two groups.
    pub fn line(mut self) -> Self {
        self.parts.push(Part::Line);
        self
    }
    pub fn place(mut self, place: Place) -> Self {
        self.place = place;
        self
    }
}
impl<T: Opens + 'static> RenderOnce for Menu<T> {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let state = Open::of(&self.id, window, cx);
        let open = state.read(cx).open;
        let items = names(&self.parts);
        let trigger = {
            let (state, items) = (state.clone(), items.clone());
            self.trigger.open(open).then(move |window, cx| {
                state.update(cx, |s, cx| {
                    s.toggle(window, cx);
                    // Who comes with the keys starts on the first line.
                    if s.open && s.by_keys() {
                        s.at = step(&items, None, 1);
                    }
                })
            })
        };
        let parts = self.parts;
        let (look, here) = (t.clone(), state.clone());
        float(self.id, &state, trigger, self.place, px(6.), &t, window, cx, move |window, cx| {
            list(parts, items, &here, window.viewport_size().height, &look, cx)
        })
    }
}
/// The sheet with the lines of a menu, and its keys.
fn list(
    parts: Vec<Part>,
    items: Rc<Vec<(SharedString, bool)>>,
    state: &Entity<Open>,
    height: gpui::Pixels,
    t: &Theme,
    cx: &App,
) -> Stateful<Div> {
    let at = state.read(cx).at;
    let run: Rc<Vec<Option<Then>>> = Rc::new(
        parts
            .iter()
            .filter_map(|p| match p {
                Part::Item(i) => Some(i.then.clone().filter(|_| !i.disabled)),
                _ => None,
            })
            .collect(),
    );
    let choose = {
        let state = state.clone();
        let items = items.clone();
        Rc::new(move |i: usize, window: &mut Window, cx: &mut App| {
            if !items.get(i).is_some_and(|one| one.1) {
                return;
            }
            state.update(cx, |s, cx| s.hide(window, cx));
            if let Some(then) = &run[i] {
                then(window, cx)
            }
        })
    };
    let mut i = 0;
    let rows: Vec<AnyElement> = parts
        .into_iter()
        .map(|part| match part {
            Part::Line => line(t).into_any_element(),
            Part::Label(words) => label(words, t).into_any_element(),
            Part::Item(item) => {
                let one = draw(item, i, at == Some(i), state, choose.clone(), t);
                i += 1;
                one.into_any_element()
            }
        })
        .collect();
    let menu = sheet(t)
        .id("menu")
        .role(Role::Menu)
        .min_w(px(176.))
        .max_w(px(320.))
        .max_h(height - px(24.))
        .overflow_y_scroll()
        .p(px(4.))
        .children(rows);
    keys(menu, state, items, choose)
}
fn names(parts: &[Part]) -> Rc<Vec<(SharedString, bool)>> {
    Rc::new(
        parts
            .iter()
            .filter_map(|p| match p {
                Part::Item(i) => Some((i.label.clone(), !i.disabled)),
                _ => None,
            })
            .collect(),
    )
}
/// The menu of the right mouse button, over what you put in it. Shift+F10 opens it from the keys.
#[derive(IntoElement)]
pub struct ContextMenu {
    id: ElementId,
    parts: Vec<Part>,
    area: Vec<AnyElement>,
}
impl ContextMenu {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), parts: vec![], area: vec![] }
    }
    pub fn item(mut self, item: MenuItem) -> Self {
        self.parts.push(Part::Item(item));
        self
    }
    /// The name of the items under it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.parts.push(Part::Label(label.into()));
        self
    }
    /// A line between two groups.
    pub fn line(mut self) -> Self {
        self.parts.push(Part::Line);
        self
    }
}
impl ParentElement for ContextMenu {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.area.extend(more);
    }
}
impl RenderOnce for ContextMenu {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let state = Open::of(&self.id, window, cx);
        let spot = window.use_keyed_state((self.id.clone(), "spot"), cx, |_, _| Point::<gpui::Pixels>::default());
        let area = window.use_keyed_state((self.id.clone(), "area"), cx, |_, cx| cx.focus_handle()).read(cx).clone();
        let open = state.read(cx).open;
        let items = names(&self.parts);
        let show = {
            let (state, spot, items) = (state.clone(), spot.clone(), items.clone());
            Rc::new(move |at: Point<gpui::Pixels>, window: &mut Window, cx: &mut App| {
                spot.update(cx, |s, _| *s = at);
                state.update(cx, |s, cx| {
                    s.show(window, cx);
                    if s.by_keys() {
                        s.at = step(&items, None, 1);
                    }
                })
            })
        };
        let (press, keyed) = (show.clone(), show);
        let shut = state.clone();
        let leave = state.clone();
        let menu = open.then(|| {
            let menu = list(self.parts, items, &state, window.viewport_size().height, &t, cx)
                .track_focus(&state.read(cx).focus);
            deferred(
                anchored().position(*spot.read(cx)).snap_to_window_with_margin(px(8.)).child(
                    div()
                        .id("context")
                        .key_context(KEYS)
                        .occlude()
                        .on_action(move |_: &Cancel, window, cx| leave.update(cx, |s, cx| s.hide(window, cx)))
                        .on_mouse_down_out(move |_, window, cx| shut.update(cx, |s, cx| s.hide(window, cx)))
                        .child(menu),
                ),
            )
            .with_priority(1)
        });
        let corner = window.use_keyed_state((self.id.clone(), "corner"), cx, |_, _| Point::<gpui::Pixels>::default());
        let from = corner.clone();
        div()
            .id(self.id)
            .track_focus(&area.tab_stop(true))
            .on_mouse_down(MouseButton::Right, move |e, window, cx| {
                cx.stop_propagation();
                window.prevent_default();
                press(e.position, window, cx)
            })
            .on_key_down(move |e, window, cx| {
                let key = &e.keystroke;
                if key.key == "menu" || (key.key == "f10" && key.modifiers.shift) {
                    keyed(*from.read(cx), window, cx)
                }
            })
            .on_prepaint(move |b, _, cx| corner.update(cx, |c, _| *c = b.center()))
            .children(self.area)
            .children(menu)
    }
}
/// The next line that can be chosen, round and round.
pub(super) fn step(items: &[(SharedString, bool)], from: Option<usize>, by: isize) -> Option<usize> {
    let count = items.len() as isize;
    let start = from.map_or(if by > 0 { -1 } else { count }, |i| i as isize);
    (1..=count).map(|n| (start + n * by).rem_euclid(count) as usize).find(|i| items[*i].1)
}
/// The keys that a menu and the list of a select have in common.
pub(super) fn keys(
    list: Stateful<Div>,
    state: &Entity<Open>,
    items: Rc<Vec<(SharedString, bool)>>,
    choose: Rc<dyn Fn(usize, &mut Window, &mut App)>,
) -> Stateful<Div> {
    let go = |by: isize| {
        let (state, items) = (state.clone(), items.clone());
        move |cx: &mut App| {
            state.update(cx, |s, cx| {
                s.at = step(&items, s.at, by);
                cx.notify();
            })
        }
    };
    let (up, down) = (go(-1), go(1));
    let (state, now) = (state.clone(), state.clone());
    list.key_context(LINES)
        .on_action(move |_: &SelectUp, _, cx| up(cx))
        .on_action(move |_: &SelectDown, _, cx| down(cx))
        .on_action(move |_: &Confirm, window, cx| {
            if let Some(at) = now.read(cx).at {
                choose(at, window, cx)
            }
        })
        .on_key_down(move |e, _, cx| {
            let key = e.keystroke.key.as_str();
            if e.keystroke.modifiers.control || e.keystroke.modifiers.alt || e.keystroke.modifiers.platform {
                return;
            }
            let at = state.read(cx).at;
            let to = match key {
                "home" => step(&items, None, 1),
                "end" => step(&items, None, -1),
                _ if key.chars().count() == 1 => {
                    let count = items.len();
                    let start = at.map_or(0, |i| i + 1);
                    (0..count)
                        .map(|n| (start + n) % count)
                        .find(|i| items[*i].1 && items[*i].0.to_lowercase().starts_with(&key.to_lowercase()))
                }
                _ => return,
            };
            cx.stop_propagation();
            if to.is_some() {
                state.update(cx, |s, cx| {
                    s.at = to;
                    cx.notify();
                });
            }
        })
}
/// One line, as in every list that opens.
pub(super) fn row(i: usize, at: bool, disabled: bool, ground: Hsla, state: &Entity<Open>, t: &Theme) -> Stateful<Div> {
    let (m, s) = (&t.metrics, &t.shape);
    let state = state.clone();
    div()
        .id(i)
        .relative()
        .flex()
        .items_center()
        .gap(px(10.))
        .min_h(m.h_item)
        .px(px(10.))
        .py(px(4.))
        .rounded(s.r_item)
        .line_height(m.fs_control * 1.4)
        .whitespace_nowrap()
        .when(at, |d| d.bg(ground).aria_active_descendant())
        .when(disabled, |d| d.opacity(0.45))
        .when(!disabled, |d| {
            d.on_mouse_move(move |_, _, cx| {
                if state.read(cx).at != Some(i) {
                    state.update(cx, |s, cx| {
                        s.at = Some(i);
                        cx.notify();
                    })
                }
            })
        })
}
pub(super) fn label(words: SharedString, t: &Theme) -> Div {
    div()
        .px(px(10.))
        .pt(px(8.))
        .pb(px(4.))
        .text_size(t.metrics.fs_small)
        .font_weight(FontWeight::SEMIBOLD)
        .text_color(t.colours.muted_foreground)
        .child(words)
}
fn line(t: &Theme) -> Div {
    div().mx(px(-4.)).my(px(4.)).h(px(1.)).bg(t.colours.border)
}
fn draw(
    item: MenuItem,
    i: usize,
    at: bool,
    state: &Entity<Open>,
    choose: Rc<dyn Fn(usize, &mut Window, &mut App)>,
    t: &Theme,
) -> Stateful<Div> {
    let c = &t.colours;
    let ink = if item.danger { c.destructive } else { c.popover_foreground };
    let ground = if item.danger { c.destructive_soft } else { c.accent };
    let mark = match item.kind {
        Kind::Check(true) => Some(div().absolute().left(px(10.)).child(Icon::Check.colour(c.link))),
        Kind::Choice(true) => Some(div().absolute().left(px(16.)).size(px(8.)).rounded_full().bg(c.link)),
        _ => None,
    };
    let on = |on: bool| if on { Toggled::True } else { Toggled::False };
    row(i, at, item.disabled, ground, state, t)
        .map(|d| match item.kind {
            Kind::Plain => d.role(Role::MenuItem),
            Kind::Check(is) => d.role(Role::MenuItemCheckBox).aria_toggled(on(is)).pl(px(36.)),
            Kind::Choice(is) => d.role(Role::MenuItemRadio).aria_toggled(on(is)).pl(px(36.)),
        })
        .aria_label(item.label.clone())
        .text_color(ink)
        .on_click(move |_, window, cx| choose(i, window, cx))
        .children(mark)
        .children(item.icon.map(|one| one.colour(ink)))
        .child(div().flex_1().min_w_0().truncate().child(item.label))
        .children(item.keys.map(|keys| {
            div().flex_none().pl(px(24.)).text_size(t.metrics.fs_small).text_color(c.muted_foreground).child(keys)
        }))
}
