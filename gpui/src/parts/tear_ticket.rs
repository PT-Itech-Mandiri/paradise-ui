use super::show_kit::{Grip, follow, hand_of, take};
use crate::draw::drawing;
use crate::motion::{hold, since, spring};
use crate::skin::{focus_of, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::rc::Rc;
use std::time::Duration;

const STUB: f32 = 76.;
type Then = Rc<dyn Fn(&mut Window, &mut App)>;

/// A slip with a stub to tear off: what is about to be sent, read once more, and then off it goes. Pull the stub down and it
/// comes off along the holes. A press or Enter tears it too.
#[derive(IntoElement)]
pub struct TearTicket {
    id: ElementId,
    action: SharedString,
    hint: SharedString,
    done: SharedString,
    again: Option<Duration>,
    torn: bool,
    disabled: bool,
    body: Vec<AnyElement>,
    on_tear: Option<Then>,
}
impl TearTicket {
    /// `action` is what tearing does, written on the stub.
    pub fn new(id: impl Into<ElementId>, action: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            action: action.into(),
            hint: "Tear off to send".into(),
            done: "Sent".into(),
            again: None,
            torn: false,
            disabled: false,
            body: vec![],
            on_tear: None,
        }
    }
    pub fn hint(mut self, hint: impl Into<SharedString>) -> Self {
        self.hint = hint.into();
        self
    }
    /// The stamp on the slip when it went.
    pub fn done(mut self, done: impl Into<SharedString>) -> Self {
        self.done = done.into();
        self
    }
    /// A new stub comes after this long.
    pub fn reset_after(mut self, after: Duration) -> Self {
        self.again = Some(after);
        self
    }
    /// It went before: the slip lies there without its stub.
    pub fn torn(mut self, torn: bool) -> Self {
        self.torn = torn;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_tear(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_tear = Some(Rc::new(then));
        self
    }
}
impl ParentElement for TearTicket {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.body.extend(elements);
    }
}
#[derive(Default)]
struct Ticket {
    torn: Option<bool>,
    /// How often a new stub came.
    round: usize,
}
impl RenderOnce for TearTicket {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let first = self.torn;
        let state = window.use_keyed_state((self.id.clone(), "ticket"), cx, |_, _| Ticket::default());
        let (torn, round) = {
            let s = state.read(cx);
            (s.torn.unwrap_or(first), s.round)
        };
        // A new stub after a while, if it is asked for.
        if let Some(after) = self.again.filter(|_| torn && !first)
            && since((self.id.clone(), "again"), (round, torn), after, window, cx) >= after
        {
            state.update(cx, |s, cx| {
                (s.torn, s.round) = (Some(false), s.round + 1);
                cx.notify();
            });
        }
        let live = !self.disabled && !torn;
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let hand = hand_of(self.id.clone(), window, cx);
        let grip = hand.read(cx).grip.filter(|g| g.moved);
        let rip_id = ElementId::from((ElementId::from((self.id.clone(), "rip")), format!("{round}")));
        let pull = |g: &Grip| ((g.by().1 + g.by().0.abs() * 0.4) / 74.).clamp(0., 0.98);
        let rip = if let Some(g) = grip.filter(|_| live) {
            let at = pull(&g);
            hold(rip_id.clone(), at, 0., window, cx);
            at
        } else {
            spring(rip_id.clone(), if torn { 2_f32 } else { 0. }, if torn { 62. } else { 260. }, 0.005, window, cx)
        };
        // A new stub slides up into its place.
        let fresh = if round == 0 {
            0.
        } else {
            let entry = ElementId::from((ElementId::from((self.id.clone(), "fresh")), format!("{round}")));
            hold_once(entry.clone(), -STUB, window, cx);
            spring(entry, 0_f32, 250., 0.4, window, cx)
        };
        let (r, f) = (rip.clamp(0., 1.), (rip - 1.).max(0.));
        let gone = torn && rip >= 1.9;
        let tear: Then = {
            let (state, then) = (state.clone(), self.on_tear);
            Rc::new(move |window, cx| {
                if !live {
                    return;
                }
                state.update(cx, |s, cx| {
                    s.torn = Some(true);
                    cx.notify();
                });
                if let Some(then) = &then {
                    then(window, cx)
                }
            })
        };
        let (paper, ink) = (c.card, c.card_foreground);
        let holes = c.background;
        let line = drawing(move |pen| {
            let (w, _) = pen.size();
            let mut x = 6.;
            while x < w {
                pen.disc((x, 0.), 3.4, holes);
                x += 12.;
            }
        })
        .absolute()
        .top_0()
        .left_0()
        .w_full()
        .h(px(6.));
        let keys = tear.clone();
        let stub = div()
            .id(self.id.clone())
            .role(Role::Button)
            .aria_label(self.action.clone())
            .when(live, |d| d.track_focus(&focus.tab_stop(true)))
            .absolute()
            .top(px(r * 10. + f * f * 210. + fresh))
            .left(px(r * 4. + f * 34.))
            .w_full()
            .h(px(STUB))
            .flex()
            .items_center()
            .justify_between()
            .gap(px(12.))
            .bg(paper)
            .text_color(ink)
            .rounded_b(px(4.))
            .opacity((1. - (f - 0.35).max(0.) * 1.9).clamp(0., 1.))
            .map(|d| if live { d.cursor_grab() } else { d.cursor_not_allowed() })
            .child(line)
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap(px(2.))
                    .pt(px(6.))
                    .pl(px(20.))
                    .when(self.disabled, |d| d.opacity(0.55))
                    .child(div().text_size(px(16.)).font_weight(FontWeight::EXTRA_BOLD).child(self.action))
                    .child(div().text_size(px(12.)).font_weight(FontWeight::MEDIUM).text_color(c.muted_foreground).child(self.hint)),
            )
            .child(
                div()
                    .mt(px(6.))
                    .mr(px(20.))
                    .flex()
                    .items_center()
                    .justify_center()
                    .size(px(36.))
                    .rounded_full()
                    .border_2()
                    .border_color(c.input)
                    .when(self.disabled, |d| d.opacity(0.4))
                    .child(Icon::ArrowDown.size(px(20.))),
            )
            .when(ringed, |d| d.child(ring(&t, px(4.), px(0.))))
            .on_key_down(move |e, window, cx| {
                if !e.is_held && matches!(e.keystroke.key.as_str(), "enter" | "space") {
                    cx.stop_propagation();
                    keys(window, cx)
                }
            })
            .on_click({
                let tear = tear.clone();
                move |e, window, cx| {
                    if let gpui::ClickEvent::Mouse(m) = e
                        && (m.up.position.y - m.down.position.y).abs() < px(6.)
                    {
                        tear(window, cx)
                    }
                }
            });
        let stub = if live { take(stub, &hand, 0) } else { stub };
        let let_go = move |_: usize, g: &Grip, window: &mut Window, cx: &mut App| {
            if g.moved && pull(g) + g.speed.1 * 0.00035 > 0.62 {
                tear(window, cx)
            }
        };
        let shadow = vec![crate::colour::shadow(0., 1., 3., 0., gpui::black().opacity(if t.dark { 0.6 } else { 0.2 }), false)];
        div()
            .relative()
            .w_full()
            .max_w(px(320.))
            .child(
                div()
                    .relative()
                    .p(px(20.))
                    .bg(paper)
                    .text_color(ink)
                    .rounded_t(px(4.))
                    .shadow(shadow)
                    .children(self.body)
                    .when(torn, |d| {
                        d.child(
                            div()
                                .absolute()
                                .right(px(16.))
                                .bottom(px(16.))
                                .flex()
                                .items_center()
                                .gap(px(4.))
                                .px(px(8.))
                                .py(px(2.))
                                .rounded(px(5.))
                                .border(px(2.5))
                                .border_color(c.success)
                                .text_color(c.success)
                                .text_size(px(14.))
                                .font_weight(FontWeight::EXTRA_BOLD)
                                .child(Icon::Check.size(px(16.)))
                                .child(self.done),
                        )
                    }),
            )
            .child(div().relative().h(px(STUB)).when(!gone, |d| d.child(stub)))
            .child(follow(&hand, let_go))
    }
}
/// Puts a spring at `at` the first time it is asked for, so that it comes from there.
fn hold_once(id: ElementId, at: f32, window: &mut Window, cx: &mut App) {
    let done = window.use_keyed_state((id.clone(), "once"), cx, |_, _| false);
    if !*done.read(cx) {
        done.update(cx, |d, _| *d = true);
        hold(id, at, 0., window, cx);
    }
}
