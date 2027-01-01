use super::show_kit::{Grip, follow, hand_of, housing, take};
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::rc::Rc;

const FRONT: f32 = 56.;
type Turn = Rc<dyn Fn(&Option<SharedString>, &mut Window, &mut App)>;

/// One drawer: what is written on its front and what lies in it.
pub struct DrawerTray {
    id: SharedString,
    label: SharedString,
    note: Option<SharedString>,
    body: AnyElement,
}
impl DrawerTray {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>, body: impl IntoElement) -> Self {
        Self { id: id.into(), label: label.into(), note: None, body: body.into_any_element() }
    }
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
}
/// Drawers on rails: pull one out or press it, and the one that was open goes back. The cabinet is as high as it will ever
/// get, so nothing on the page moves. You keep which one is open.
#[derive(IntoElement)]
pub struct DrawerStack {
    id: ElementId,
    label: SharedString,
    trays: Vec<DrawerTray>,
    open: Option<SharedString>,
    room: f32,
    on_change: Option<Turn>,
}
impl DrawerStack {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, trays: Vec<DrawerTray>) -> Self {
        Self { id: id.into(), label: label.into(), trays, open: None, room: 168., on_change: None }
    }
    /// The one that is open.
    pub fn open(mut self, open: Option<SharedString>) -> Self {
        self.open = open;
        self
    }
    /// How deep a tray is, in pixels.
    pub fn room(mut self, room: f32) -> Self {
        self.room = room;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Option<SharedString>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for DrawerStack {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, s) = (&t.colours, &t.shape);
        let h = housing(&t);
        let room = self.room;
        let count = self.trays.len();
        let at = self.open.as_ref().and_then(|o| self.trays.iter().position(|d| d.id == *o));
        let hand = hand_of(self.id.clone(), window, cx);
        let grip = hand.read(cx).grip.filter(|g| g.moved);
        let taken = hand.read(cx).what;
        let corner = (s.r_control * 0.8).min(px(8.)).max(px(3.));
        let high = count as f32 * FRONT + room + 4.;
        let ids: Vec<SharedString> = self.trays.iter().map(|d| d.id.clone()).collect();
        let then = self.on_change;
        let turn: Rc<dyn Fn(usize, bool, &mut Window, &mut App)> = Rc::new(move |i, to, window, cx| {
            let open = at == Some(i);
            if to != open
                && let Some(then) = &then
            {
                then(&to.then(|| ids[i].clone()), window, cx)
            }
        });
        let mut drawers = vec![];
        for (i, tray) in self.trays.into_iter().enumerate() {
            let key = |name: &'static str| ElementId::from((ElementId::from((self.id.clone(), name)), tray.id.clone()));
            let open = at == Some(i);
            // An open one above it has pushed this one down.
            let below = at.is_some_and(|a| i > a);
            let place = spring(key("place"), if below { room } else { 0. }, 250., 0.4, window, cx);
            // While a hand pulls, the tray comes with it. The ones below make room once it is let go.
            let pulled = grip.filter(|_| taken == i);
            let out = if let Some(g) = pulled {
                let out = (if open { 1. } else { 0. } + g.by().1 / room).clamp(0., 1.);
                hold(key("run"), out, 0., window, cx);
                out
            } else {
                spring(key("run"), if open { 1_f32 } else { 0. }, 250., 0.002, window, cx)
            };
            let front_id = key("front");
            let (focus, ringed) = focus_of(&front_id, window, cx);
            let press = turn.clone();
            let keys = turn.clone();
            let front = div()
                .id(front_id)
                .role(Role::Button)
                .aria_label(tray.label.clone())
                .aria_expanded(open)
                .track_focus(&focus.tab_stop(true))
                .absolute()
                .left_0()
                .right_0()
                .top_0()
                .h(px(FRONT - 3.))
                .flex()
                .items_center()
                .gap(px(12.))
                .px(px(14.))
                .rounded(corner)
                .bg(h.body)
                .border_b_3()
                .border_color(h.body_dim)
                .shadow(vec![crate::colour::shadow(0., 2., 3., 0., gpui::black().opacity(0.28), false)])
                .cursor_grab()
                // A card in a frame, as on an archive.
                .child(
                    div()
                        .px(px(10.))
                        .py(px(4.))
                        .rounded(px(3.))
                        .bg(c.card)
                        .text_color(c.card_foreground)
                        .border_2()
                        .border_color(crate::colour::hex(0x7b8089))
                        .text_size(px(14.))
                        .line_height(px(20.))
                        .font_weight(FontWeight::BOLD)
                        .child(tray.label.clone()),
                )
                .children(tray.note.map(|note| {
                    div().text_size(px(12.)).font_weight(FontWeight::SEMIBOLD).text_color(c.foreground.opacity(0.75)).child(note)
                }))
                // The grip.
                .child(
                    div()
                        .ml_auto()
                        .h(px(15.))
                        .w(px(64.))
                        .rounded_b(px(9.))
                        .rounded_t(px(3.))
                        .bg(crate::colour::hex(0x5d626a))
                        .border_b_4()
                        .border_color(crate::colour::hex(0x42464d)),
                )
                .when(ringed, |d| d.child(ring(&t, corner, px(-2.))))
                .on_key_down(move |e, window, cx| {
                    if !e.is_held && matches!(e.keystroke.key.as_str(), "enter" | "space") {
                        cx.stop_propagation();
                        keys(i, !open, window, cx)
                    }
                })
                .on_click(move |e, window, cx| {
                    // Let go where it was taken: a press. A pull is heard by the hand.
                    if let gpui::ClickEvent::Mouse(m) = e
                        && (m.up.position.y - m.down.position.y).abs() < px(6.)
                    {
                        press(i, !open, window, cx)
                    }
                });
            let front = take(front, &hand, i);
            let depth = (room + 4.) * out.clamp(0., 1.);
            drawers.push(
                div()
                    .absolute()
                    .left_0()
                    .right_0()
                    .top(px(i as f32 * FRONT + place))
                    .h(px(FRONT + depth))
                    .when(out > 0.01, |d| {
                        d.child(
                            div()
                                .absolute()
                                .left(px(6.))
                                .right(px(6.))
                                .top(px(FRONT - 6.))
                                .h(px(depth))
                                .overflow_hidden()
                                .child(
                                    // It comes out from under the front.
                                    div()
                                        .absolute()
                                        .left_0()
                                        .right_0()
                                        .bottom_0()
                                        .h(px(room + 4.))
                                        .flex()
                                        .flex_col()
                                        .p(px(8.))
                                        .pt(px(10.))
                                        .rounded_b(px(8.))
                                        .bg(h.slot)
                                        .child(
                                            div()
                                                .id(key("body"))
                                                .flex_1()
                                                .min_h_0()
                                                .overflow_y_scroll()
                                                .rounded(px(4.))
                                                .bg(c.card)
                                                .text_color(c.card_foreground)
                                                .px(px(14.))
                                                .py(px(12.))
                                                .text_size(px(14.))
                                                .child(tray.body),
                                        ),
                                ),
                        )
                    })
                    .child(front),
            );
        }
        let let_go = move |i: usize, g: &Grip, window: &mut Window, cx: &mut App| {
            if !g.moved {
                return;
            }
            let open = at == Some(i);
            let out = (if open { 1. } else { 0. } + g.by().1 / room).clamp(0., 1.);
            turn(i, out + g.speed.1 / room / 6. > if open { 0.75 } else { 0.25 }, window, cx)
        };
        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label)
            .w_full()
            .max_w(px(448.))
            .p(px(10.))
            .rounded((s.r_control * 1.2).min(px(14.)).max(px(4.)))
            .bg(h.body)
            .shadow(vec![crate::colour::shadow(0., 4., 10., 0., gpui::black().opacity(if t.dark { 0.4 } else { 0.12 }), false)])
            .child(
                div()
                    .relative()
                    .overflow_hidden()
                    .h(px(high))
                    .rounded((s.r_control * 0.8).min(px(9.)).max(px(3.)))
                    .bg(h.slot)
                    .child(div().absolute().left(px(4.)).right(px(4.)).top(px(4.)).bottom_0().children(drawers))
                    .child(follow(&hand, let_go)),
            )
    }
}
