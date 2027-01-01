use super::key_paint::{CapTone, Haul, cap_shadow, haul, housing, own_icon, round, slot_shadow, tick};
use crate::Theme;
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, Bounds, ElementId, Entity, FontWeight, Pixels, SharedString, Task, Window, div, px, white};
use gpui_base::ElementExt as _;
use std::rc::Rc;
use std::time::Duration;

const HANDLE: f32 = 56.;
/// Teeth in the rail.
const TEETH: usize = 9;

#[derive(Default)]
struct Bolt {
    at: Bounds<Pixels>,
    /// Where the bolt stands when nobody drags it, from 0 to 1.
    to: f32,
    pulled: Option<f32>,
    from: f32,
    open: bool,
    back: Option<Task<()>>,
}
impl Bolt {
    fn way(&self) -> f32 {
        (f32::from(self.at.size.width) - HANDLE - 10.).max(1.)
    }
}

/// A bolt on a rail, for one step that has to be meant. Drag it to the end, throw it, or press Enter. Let go too early and
/// the spring pulls it back.
#[derive(IntoElement)]
pub struct SlideUnlock {
    id: ElementId,
    label: SharedString,
    done: SharedString,
    tone: CapTone,
    reset_after: Duration,
    disabled: bool,
    on_unlock: Option<super::base::Then>,
}
impl SlideUnlock {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            done: "Dispatched".into(),
            tone: CapTone::Red,
            reset_after: Duration::from_millis(2200),
            disabled: false,
            on_unlock: None,
        }
    }
    pub fn done(mut self, done: impl Into<SharedString>) -> Self {
        self.done = done.into();
        self
    }
    pub fn tone(mut self, tone: CapTone) -> Self {
        self.tone = tone;
        self
    }
    /// How long it stays unlocked. Zero keeps it there.
    pub fn reset_after(mut self, after: Duration) -> Self {
        self.reset_after = after;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_unlock(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_unlock = Some(Rc::new(then));
        self
    }
}
fn open(state: &Entity<Bolt>, after: Duration, then: &Option<super::base::Then>, window: &mut Window, cx: &mut App) {
    let back = (!after.is_zero()).then(|| {
        let state = state.clone();
        window.spawn(cx, async move |cx| {
            cx.background_executor().timer(after).await;
            cx.update(|_, cx| {
                state.update(cx, |b, cx| {
                    (b.open, b.to) = (false, 0.);
                    cx.notify();
                })
            })
            .ok();
        })
    });
    state.update(cx, |b, cx| {
        (b.open, b.to, b.pulled, b.back) = (true, 1., None, back);
        cx.notify();
    });
    if let Some(then) = then {
        then(window, cx)
    }
}
impl RenderOnce for SlideUnlock {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let state = window.use_keyed_state((self.id.clone(), "bolt"), cx, |_, _| Bolt::default());
        let (to, pulled, unlocked, way) = {
            let b = state.read(cx);
            let way = if b.at.size.width > px(0.) { b.way() } else { 320. - HANDLE - 10. };
            (b.to, b.pulled, b.open, way)
        };
        let at = match pulled {
            Some(at) => {
                hold((self.id.clone(), "bolt"), at, 0., window, cx);
                at
            }
            None => spring((self.id.clone(), "bolt"), to, if unlocked { 1400. } else { 520. }, 0.002, window, cx),
        };
        let x = at.clamp(0., 1.) * way;
        let live = !self.disabled && !unlocked;
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let paint = (if unlocked { CapTone::Teal } else { self.tone }).paint(&t);
        let corner = round(&t, 1.5, 5., 18.);
        let inner = round(&t, 1.3, 4., 14.);

        let rail = div().absolute().inset(px(4.)).rounded(inner).overflow_hidden().when(x > 1., |d| {
            d.child(div().absolute().top_0().bottom_0().left_0().w(px(x + HANDLE / 2.)).rounded(inner).bg(paint.cap).opacity(0.55))
        });
        let teeth = div()
            .absolute()
            .left(px(34.))
            .right(px(34.))
            .bottom(px(9.))
            .flex()
            .justify_between()
            .children((0..=TEETH).map(|_| div().w(px(2.)).h(px(5.)).rounded_full().bg(h.on_slot.opacity(0.35))));
        let words = |left: f32, right: f32| {
            div()
                .absolute()
                .inset_0()
                .flex()
                .items_center()
                .justify_center()
                .gap(px(6.))
                .pl(px(left))
                .pr(px(right))
                .text_size(px(14.))
                .font_weight(FontWeight::BOLD)
        };
        let ask = words(56., 0.)
            .text_color(h.on_slot)
            .opacity(if unlocked { 0. } else { (1. - at * 1.6).clamp(0., 1.) })
            .child(self.label.clone())
            .child(own_icon!("chevrons-right").size(px(16.)).colour(h.on_slot.opacity(0.7)));
        let mark = tick((self.id.clone(), "said"), unlocked, 20., white(), &t, window, cx);
        let said = words(0., 56.).text_color(white()).opacity(if unlocked { 1. } else { 0. }).child(mark).child(self.done.clone());
        let lock = if unlocked { own_icon!("lock-open") } else { own_icon!("lock") };
        let handle = div()
            .absolute()
            .top(px(5.))
            .left(px(5. + x))
            .w(px(HANDLE))
            .h(px(45.))
            .flex()
            .items_center()
            .justify_center()
            .rounded(round(&t, 1.1, 4., 13.))
            .bg(paint.cap)
            .shadow(cap_shadow(&paint, 5.))
            .child(lock.size(px(22.)).colour(paint.on));

        let (measure, keys, then, after) = (state.clone(), state.clone(), self.on_unlock.clone(), self.reset_after);
        let track = div()
            .id(self.id.clone())
            .role(gpui::Role::Slider)
            .aria_label(if unlocked { self.done.clone() } else { self.label.clone() })
            .aria_numeric_value(if unlocked { 100. } else { (f64::from(at).clamp(0., 1.) * 100.).round() })
            .aria_min_numeric_value(0.)
            .aria_max_numeric_value(100.)
            .relative()
            .flex_none()
            .w_full()
            .max_w(px(384.))
            .h(px(60.))
            .rounded(corner)
            .bg(h.slot)
            .shadow(slot_shadow())
            .on_prepaint(move |b, window, cx| {
                let moved = measure.update(cx, |m, _| std::mem::replace(&mut m.at, b).size.width != b.size.width);
                if moved {
                    let measure = measure.clone();
                    window.on_next_frame(move |_, cx| measure.update(cx, |_, cx| cx.notify()));
                }
            })
            .map(|d| if self.disabled { d.opacity(0.5).cursor_not_allowed() } else { d.cursor_grab() })
            .when(!self.disabled, |d| {
                d.track_focus(&focus.tab_stop(true)).on_key_down(move |e, window, cx| {
                    if keys.read(cx).open {
                        return;
                    }
                    let by = match e.keystroke.key.as_str() {
                        "enter" | "space" | "end" => 1.,
                        "right" | "up" => 0.25,
                        "left" | "down" => -0.25,
                        "home" => -1.,
                        _ => return,
                    };
                    cx.stop_propagation();
                    let next = (keys.read(cx).to + by).clamp(0., 1.);
                    if next >= 1. {
                        open(&keys, after, &then, window, cx)
                    } else {
                        keys.update(cx, |b, cx| (b.to, _) = (next, cx.notify()))
                    }
                })
            })
            .child(rail)
            .child(teeth)
            .child(ask)
            .child(said)
            .child(handle)
            .when(ringed, |d| d.child(ring(&t, corner, px(3.))));
        let then = self.on_unlock.clone();
        haul(track, &(self.id.clone(), "drag").into(), live, window, cx, move |phase, by, window, cx| match phase {
            Haul::Start => state.update(cx, |b, _| b.from = b.to),
            Haul::Move => state.update(cx, |b, cx| {
                b.pulled = Some((b.from + by.dx / b.way()).clamp(0., 1.));
                cx.notify();
            }),
            Haul::End => {
                let (Some(at), way) = (state.read(cx).pulled, state.read(cx).way()) else { return };
                // Thrown hard enough it gets there by itself.
                if by.moved && at + by.vx / way * 0.16 >= 0.86 {
                    open(&state, after, &then, window, cx)
                } else {
                    state.update(cx, |b, cx| {
                        (b.pulled, b.to) = (None, 0.);
                        cx.notify();
                    })
                }
            }
        })
    }
}
