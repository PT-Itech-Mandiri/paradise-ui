use super::key_paint::{CapTone, Haul, haul, housing, own_icon, plate_shadow, round, slot_shadow};
use super::push_button::{PushButton, Work};
use crate::Theme;
use crate::colour::{hex, shadow};
use crate::draw::drawing;
use crate::motion::{hold, since, spring};
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, ElementId, Entity, FontWeight, SharedString, Task, Window, black, div, px};
use std::rc::Rc;
use std::time::Duration;

/// How far the cover swings, in degrees.
const OPEN: f32 = 118.;
/// How high the cover is when it is shut.
const COVER: f32 = 89.;

#[derive(Default)]
struct Guard {
    open: bool,
    over: bool,
    /// The angle under the finger.
    pulled: Option<f32>,
    said: bool,
}

/// A button under a hinged cover, for what cannot be taken back. Lift the cover, then press. It falls shut by itself when
/// nobody is at it any more, and Escape shuts it at once.
#[derive(IntoElement)]
pub struct GuardButton {
    id: ElementId,
    label: SharedString,
    cover: SharedString,
    wait: Duration,
    disabled: bool,
    on_confirm: Option<super::base::Then>,
    work: Option<Work>,
}
impl GuardButton {
    /// `label` says what the button does.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            cover: "Lift to unlock".into(),
            wait: Duration::from_millis(5000),
            disabled: false,
            on_confirm: None,
            work: None,
        }
    }
    /// What stands on the cover.
    pub fn cover(mut self, cover: impl Into<SharedString>) -> Self {
        self.cover = cover.into();
        self
    }
    /// How long the cover stays up after the pointer and the focus are gone.
    pub fn wait(mut self, wait: Duration) -> Self {
        self.wait = wait;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_confirm(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_confirm = Some(Rc::new(then));
        self
    }
    /// The button under the cover stays down until this task is through.
    pub fn work(mut self, work: impl Fn(&mut Window, &mut App) -> Task<bool> + 'static) -> Self {
        self.work = Some(Rc::new(work));
        self
    }
}
fn turn(state: &Entity<Guard>, open: bool, cx: &mut App) {
    state.update(cx, |s, cx| {
        (s.open, s.pulled) = (open, None);
        cx.notify();
    })
}
fn said(state: &Entity<Guard>, said: bool, cx: &mut App) {
    state.update(cx, |s, cx| (s.said, _) = (said, cx.notify()))
}
impl RenderOnce for GuardButton {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let state = window.use_keyed_state((self.id.clone(), "guard"), cx, |_, _| Guard::default());
        let h = housing(&t);
        let ink = CapTone::Ink.paint(&t);
        let (open, over, pulled, done) = {
            let s = state.read(cx);
            (s.open, s.over, s.pulled, s.said)
        };
        let lid_id: ElementId = (self.id.clone(), "lid").into();
        let (lid_focus, lid_ringed) = focus_of(&lid_id, window, cx);
        let work_id: ElementId = (self.id.clone(), "work").into();
        let (inner_focus, _) = focus_of(&work_id, window, cx);
        let angle = match pulled {
            Some(angle) => {
                hold((self.id.clone(), "hinge"), angle, 0., window, cx);
                angle
            }
            None => spring((self.id.clone(), "hinge"), if open { OPEN } else { 0. }, if open { 230. } else { 420. }, 0.2, window, cx),
        };
        // Nobody at it: it falls shut after a while.
        let focused = lid_focus.is_focused(window) || inner_focus.is_focused(window);
        let alone = open && !over && !focused;
        let wait = if done { Duration::from_millis(1500) } else { self.wait };
        if alone {
            if since((self.id.clone(), "alone"), (done, true), wait, window, cx) >= wait {
                let state = state.clone();
                window.defer(cx, move |_, cx| turn(&state, false, cx));
            }
        } else {
            since((self.id.clone(), "alone"), (done, false), Duration::ZERO, window, cx);
        }

        let mut button = PushButton::new(work_id, self.label.clone()).full();
        button.inert = !open;
        let (keep, then, waits) = (state.clone(), self.on_confirm.clone(), self.work.is_some());
        button = button.on_click(move |window, cx| {
            if let Some(then) = &then {
                then(window, cx)
            }
            if !waits {
                said(&keep, true, cx)
            }
        });
        if let Some(work) = self.work.clone() {
            let state = state.clone();
            button = button.work(move |window, cx| {
                let task = work(window, cx);
                let state = state.clone();
                window.spawn(cx, async move |cx| {
                    let well = task.await;
                    cx.update(|_, cx| said(&state, well, cx)).ok();
                    well
                })
            });
        }

        // Seen from the front the cover grows shorter towards the hinge, and stands up behind it past a quarter turn.
        let high = (COVER * angle.to_radians().cos().abs()).max(5.);
        let back = angle > 90.;
        let corner = round(&t, 1., 3., 10.);
        let face = div()
            .absolute()
            .inset_0()
            .flex()
            .flex_col()
            .items_center()
            .justify_center()
            .overflow_hidden()
            .rounded(corner)
            .bg(ink.cap)
            .shadow(vec![shadow(0., 1., 0., 0., ink.rim, true), shadow(0., 5., 0., 0., ink.wall, false)])
            .child(
                div()
                    .absolute()
                    .top(px(6.))
                    .left_0()
                    .right_0()
                    .flex()
                    .items_center()
                    .justify_center()
                    .gap(px(4.))
                    .text_size(px(11.))
                    .line_height(px(12.))
                    .font_weight(FontWeight::SEMIBOLD)
                    .opacity(0.85)
                    .child(own_icon!("chevron-up").size(px(12.)))
                    .child(self.cover.clone()),
            )
            .child(
                div()
                    .px(px(16.))
                    .pt(px(8.))
                    .text_size(px(14.))
                    .line_height(px(17.))
                    .font_weight(FontWeight::EXTRA_BOLD)
                    .text_center()
                    .child(self.label.clone()),
            )
            // The hatched edge says that this one is different.
            .child(
                drawing(move |pen| {
                    let (w, h) = pen.size();
                    pen.fill(&[(0., 0.), (w, 0.), (w, h), (0., h)], hex(0x26241f));
                    let mut x = 0.;
                    while x + h < w {
                        let stripe = [(x, 0.), ((x + 10.).min(w), 0.), ((x + 10. + h).min(w), h), (x + h, h)];
                        pen.fill(&stripe, hex(0xd9a900));
                        x += 20.;
                    }
                })
                .absolute()
                .left(px(3.))
                .right(px(3.))
                .bottom_0()
                .h(px(9.)),
            );
        let ribs = div()
            .absolute()
            .inset_0()
            .flex()
            .flex_col()
            .justify_center()
            .gap(px((high / 6.).max(1.)))
            .px(px(12.))
            .rounded(corner)
            .bg(ink.wall)
            .children((0..3).map(|_| div().h(px(3.)).rounded_full().bg(ink.foot)));

        let lid = {
            let (state, click) = (state.clone(), state.clone());
            let live = !self.disabled;
            let name: SharedString =
                if open { "Close the cover".into() } else { format!("{}: {}", self.cover, self.label).into() };
            let lid = div()
                .id(lid_id.clone())
                .role(gpui::Role::Button)
                .aria_label(name)
                .aria_expanded(open)
                .absolute()
                .left(px(7.))
                .right(px(7.))
                .top(px(if back { 5. - high } else { 5. }))
                .h(px(high))
                .occlude()
                .text_color(ink.on)
                .when(live, |d| {
                    d.cursor_grab().track_focus(&lid_focus.clone().tab_stop(true)).on_click(move |_, _, cx| {
                        let open = click.read(cx).open;
                        turn(&click, !open, cx)
                    })
                })
                .child(if back { ribs } else { face })
                .when(lid_ringed, |d| d.child(ring(&t, corner, px(3.))));
            // Drag up to lift it.
            haul(lid, &lid_id, live && !open, window, cx, move |phase, by, _, cx| match phase {
                Haul::Move if by.moved => state.update(cx, |s, cx| {
                    s.pulled = Some((-by.dy * 1.7).clamp(0., OPEN));
                    cx.notify();
                }),
                Haul::End => {
                    let Some(angle) = state.read(cx).pulled else { return };
                    turn(&state, angle - by.vy * 0.08 > 48., cx)
                }
                _ => {}
            })
        };
        let pin = || {
            div()
                .w(px(36.))
                .h_full()
                .rounded(px(3.))
                .bg(hex(0x6d7078))
                .shadow(vec![shadow(0., -3., 0., 0., hex(0x52555c), true), shadow(0., 2., 2., 0., black().opacity(0.25), false)])
        };
        let plate = div()
            .relative()
            .rounded(round(&t, 1.2, 4., 14.))
            .p(px(12.))
            .bg(h.body)
            .shadow(plate_shadow(&t, &h))
            .child(
                div()
                    .relative()
                    .rounded(round(&t, 0.8, 3., 8.))
                    .px(px(12.))
                    .pt(px(10.))
                    .pb(px(12.))
                    .min_w(px(216.))
                    .bg(h.slot)
                    .shadow(slot_shadow())
                    .child(button),
            )
            .child(
                div()
                    .absolute()
                    .left(px(8.))
                    .right(px(8.))
                    .top(px(8.))
                    .bottom_0()
                    .rounded(px(10.))
                    .shadow(vec![shadow(0., 6., 12., 0., black().opacity(0.4 * (1. - angle / 80.).max(0.)), false)]),
            )
            .child(lid)
            .child(div().absolute().left(px(20.)).right(px(20.)).top(px(-3.)).h(px(11.)).flex().justify_between().child(pin()).child(pin()));
        let (hover, shut) = (state.clone(), state);
        div()
            .id(self.id)
            .relative()
            .flex_none()
            .pt(px(46.))
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .on_hover(move |over, _, cx| {
                let over = *over;
                hover.update(cx, |s, cx| {
                    (s.over, s.said) = (over, s.said && !over);
                    cx.notify();
                })
            })
            .on_key_down(move |e, window, cx| {
                if e.keystroke.key == "escape" && shut.read(cx).open {
                    cx.stop_propagation();
                    lid_focus.focus(window, cx);
                    turn(&shut, false, cx)
                }
            })
            .child(plate)
    }
}
