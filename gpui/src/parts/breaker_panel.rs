use super::base::Give;
use super::machine::{Enamel, Housing, Phase, grip_of, gripped, housing, moulded, paint, plate, slot};
use crate::colour::{hex, shadow};
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, black, div, px};
use std::rc::Rc;

/// How far a handle goes.
const WAY: f32 = 30.;

/// One switch of a [`BreakerPanel`].
#[derive(Clone, Debug, Default)]
pub struct Breaker {
    pub id: SharedString,
    pub label: SharedString,
    /// What it feeds, or what it does.
    pub note: Option<SharedString>,
    pub on: bool,
    /// It threw itself: why, in a few words. The handle hangs in the middle until somebody resets it.
    pub tripped: Option<SharedString>,
    pub disabled: bool,
}
impl Breaker {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), ..Self::default() }
    }
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    pub fn on(mut self, on: bool) -> Self {
        self.on = on;
        self
    }
    pub fn tripped(mut self, why: impl Into<SharedString>) -> Self {
        self.tripped = Some(why.into());
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}
type Thrown = Rc<dyn Fn(&SharedString, bool, &mut Window, &mut App)>;
struct Main {
    on: bool,
    label: SharedString,
    note: Option<SharedString>,
    then: Give<bool>,
}
/// Settings that are on or off, as a panel of breakers, with one main breaker over all of them if you give it one. A
/// service that failed stands tripped in the middle and says why, until it is reset. You keep the values.
#[derive(IntoElement)]
pub struct BreakerPanel {
    id: ElementId,
    label: SharedString,
    breakers: Vec<Breaker>,
    main: Option<Main>,
    disabled: bool,
    on_change: Option<Thrown>,
}
impl BreakerPanel {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), breakers: vec![], main: None, disabled: false, on_change: None }
    }
    pub fn breaker(mut self, one: Breaker) -> Self {
        self.breakers.push(one);
        self
    }
    /// The one over all of them. Off, the rest keep their place and lose their light.
    pub fn main(
        mut self,
        on: bool,
        label: impl Into<SharedString>,
        note: impl Into<SharedString>,
        then: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        let note = Some(note.into()).filter(|n: &SharedString| !n.is_empty());
        self.main = Some(Main { on, label: label.into(), note, then: Rc::new(then) });
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    /// Called with the id of a breaker and what it should become when one is thrown or reset.
    pub fn on_change(mut self, then: impl Fn(&SharedString, bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
struct Handle {
    id: ElementId,
    label: SharedString,
    on: bool,
    tripped: bool,
    live: bool,
    main: bool,
    disabled: bool,
    then: Option<Give<bool>>,
}
fn handle(one: Handle, h: &Housing, t: &Theme, window: &mut Window, cx: &mut App) -> impl IntoElement + use<> {
    let (id, on, tripped) = (one.id.clone(), one.on, one.tripped);
    let grip = grip_of(&id, window, cx);
    let rest = if tripped { 0.5 } else if on { 1. } else { 0. };
    let lever: ElementId = (id.clone(), "lever").into();
    let (held, moved, value) = {
        let g = grip.read(cx);
        (g.held, g.moved, g.value)
    };
    let at = if held && moved {
        hold(lever, value, 0., window, cx);
        value
    } else {
        spring(lever, rest, 900., 0.002, window, cx)
    };
    let (focus, ringed) = focus_of(&id, window, cx);
    let corner = moulded(t, 0.7, 3., 8.);
    let p = paint(if one.main { Enamel::Red } else if tripped { Enamel::Yellow } else { Enamel::Ink }, t);
    // Thrown over its middle: it stands up there and lies down at both ends.
    let up = 1. - (at * 2. - 1.) * (at * 2. - 1.);
    let width = 34. * (1. - up * 0.14);
    let mark = h.on_slot.opacity(0.7);
    let flip = {
        let then = one.then.clone();
        Rc::new(move |to: bool, window: &mut Window, cx: &mut App| {
            if let Some(then) = &then {
                then(&to, window, cx)
            }
        })
    };
    let press = flip.clone();
    let switch = slot(h)
        .id(id.clone())
        .role(Role::Switch)
        .aria_label(one.label)
        .aria_toggled(if on && !tripped { gpui::Toggled::True } else { gpui::Toggled::False })
        .relative()
        .flex_none()
        .w(px(74.))
        .h(px(44.))
        .rounded(corner)
        .child(
            div()
                .absolute()
                .left(px(11.))
                .top(px(16.))
                .w(px(3.))
                .h(px(12.))
                .rounded_full()
                .bg(if on && one.live && !tripped { hex(0x6FD394) } else { mark }),
        )
        .child(
            div()
                .absolute()
                .right(px(8.))
                .top(px(17.))
                .size(px(10.))
                .rounded_full()
                .border_2()
                .border_color(if tripped { hex(0xFF9A4D) } else { mark }),
        )
        .child(
            div()
                .absolute()
                .left(px(5. + at * WAY + (34. - width) / 2.))
                .top(px(5. - up * 2.5))
                .w(px(width))
                .h(px(30.))
                .rounded(px(5.))
                .bg(p.cap)
                .shadow(vec![
                    shadow(0., 1., 0., 0., p.rim, true),
                    shadow(0., 4., 0., 0., p.wall, false),
                    shadow(0., 6., 6., 0., black().opacity(0.45), false),
                ])
                .children([9., width - 12.].map(|x| {
                    div().absolute().left(px(x)).top(px(6.)).bottom(px(6.)).w(px(3.)).rounded_full().bg(p.wall)
                })),
        )
        .when(ringed, |d| d.child(ring(t, corner, px(3.))))
        .when(one.disabled, |d| d.cursor_not_allowed())
        .when(!one.disabled, |d| {
            // A tripped one goes off first, which is what a press on it says.
            d.cursor_pointer()
                .track_focus(&focus.tab_stop(true))
                .on_click(move |_, window, cx| press(tripped || !on, window, cx))
        });
    if one.disabled {
        return switch.into_any_element();
    }
    let taken = grip.clone();
    gripped(switch, &id, &grip, move |pull, window, cx| match pull.phase {
        Phase::Down => taken.update(cx, |g, _| (g.start, g.value) = (rest, rest)),
        Phase::Move => taken.update(cx, |g, _| g.value = (g.start + pull.dx / WAY).clamp(0., 1.)),
        Phase::Up => {
            let (moved, value) = {
                let g = taken.read(cx);
                (g.moved, g.value)
            };
            let to = value > 0.5;
            if moved && (to != on || tripped) {
                flip(to, window, cx)
            }
        }
    })
    .into_any_element()
}
impl RenderOnce for BreakerPanel {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let h = housing(&t);
        let live = self.main.as_ref().is_none_or(|m| m.on);
        let muted = c.foreground.opacity(0.75);
        let main = self.main.map(|main| {
            let one = Handle {
                id: (self.id.clone(), "main").into(),
                label: main.label.clone(),
                on: main.on,
                tripped: false,
                live: true,
                main: true,
                disabled: self.disabled,
                then: Some(main.then),
            };
            div()
                .flex()
                .items_center()
                .gap(px(14.))
                .mb(px(8.))
                .px(px(8.))
                .py(px(6.))
                .child(handle(one, &h, &t, window, cx))
                .child(
                    div()
                        .flex()
                        .flex_col()
                        .min_w_0()
                        .child(div().text_size(px(14.)).font_weight(FontWeight::EXTRA_BOLD).child(main.label))
                        .children(main.note.map(|n| div().text_size(px(12.)).text_color(muted).truncate().child(n))),
                )
        });
        let count = self.breakers.len();
        let corner = moulded(&t, 0.8, 3., 9.);
        let mut rows = div().flex().flex_col().gap(px(3.));
        for (i, b) in self.breakers.into_iter().enumerate() {
            let tripped = b.tripped.is_some();
            let then = self.on_change.clone().map(|then| {
                let id = b.id.clone();
                Rc::new(move |to: &bool, window: &mut Window, cx: &mut App| then(&id, *to, window, cx)) as Give<bool>
            });
            let one = Handle {
                id: (self.id.clone(), format!("handle-{}", b.id)).into(),
                label: b.label.clone(),
                on: b.on,
                tripped,
                live,
                main: false,
                disabled: self.disabled || b.disabled,
                then,
            };
            let words = match (&b.tripped, b.note) {
                (Some(why), _) => Some(
                    div()
                        .text_size(px(12.))
                        .line_height(px(15.))
                        .font_weight(FontWeight::SEMIBOLD)
                        .text_color(c.warning)
                        .child(format!("Stopped: {why}")),
                ),
                (None, note) => {
                    note.map(|note| div().text_size(px(12.)).text_color(c.muted_foreground).truncate().child(note))
                }
            };
            let lamp = if tripped { hex(0xE8791F) } else if b.on && live { hex(0x3FAE6C) } else { h.tray };
            rows = rows.child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(14.))
                    .min_h(px(66.))
                    .p(px(8.))
                    .bg(c.card)
                    .text_color(c.card_foreground)
                    .when(i == 0, |d| d.rounded_t(corner))
                    .when(i + 1 == count, |d| d.rounded_b(corner))
                    .child(handle(one, &h, &t, window, cx))
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .flex_1()
                            .min_w_0()
                            .when(!live, |d| d.opacity(0.8))
                            .child(div().text_size(px(14.)).font_weight(FontWeight::BOLD).truncate().child(b.label))
                            .children(words),
                    )
                    .child(
                        div()
                            .mr(px(6.))
                            .flex_none()
                            .size(px(10.))
                            .rounded_full()
                            .bg(lamp)
                            .shadow(vec![shadow(0., 1., 1., 0., black().opacity(0.3), true)]),
                    ),
            );
        }
        plate(&h, &t)
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label)
            .w_full()
            .max_w(px(448.))
            .p(px(10.))
            .rounded(moulded(&t, 1.2, 4., 14.))
            .when(self.disabled, |d| d.opacity(0.5))
            .children(main)
            .child(rows)
    }
}
