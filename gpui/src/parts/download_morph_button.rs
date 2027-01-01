use super::key_paint::{CapTone, Press, own_icon, round, slot_shadow, tick};
use super::push_button::{PushSize, body};
use crate::Theme;
use crate::colour::hex;
use crate::motion::spring;
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, ElementId, Entity, FontWeight, SharedString, Task, Window, div, px, relative, white};
use gpui_base::transition;
use std::rc::Rc;
use std::time::{Duration, Instant};

#[derive(Clone, Copy, Debug, Default, PartialEq)]
enum Phase {
    #[default]
    Idle,
    /// Since when, for a download that only shows the way.
    Loading(Option<Instant>),
    Done,
}
#[derive(Default)]
struct Morph {
    phase: Phase,
    share: f32,
    wait: Option<Task<()>>,
}
impl Morph {
    fn go(state: &Entity<Self>, phase: Phase, share: f32, cx: &mut App) {
        state.update(cx, |m, cx| {
            (m.phase, m.share) = (phase, share);
            cx.notify();
        })
    }
}
/// Where a download tells how far it is.
#[derive(Clone)]
pub struct DownloadReport(Entity<Morph>);
impl DownloadReport {
    /// From 0 to 100.
    pub fn set(&self, percent: f32, cx: &mut App) {
        self.0.update(cx, |m, cx| {
            m.share = (percent / 100.).clamp(0., 1.);
            cx.notify();
        })
    }
}
type Download = Rc<dyn Fn(DownloadReport, &mut Window, &mut App) -> Task<bool>>;

/// A download button that stays down while it works. A window opens in the cap, the paint runs through it with the number,
/// and when it is there the cap comes up again with a tick. The button keeps its size all the way.
#[derive(IntoElement)]
pub struct DownloadMorphButton {
    id: ElementId,
    label: SharedString,
    done: SharedString,
    tone: CapTone,
    duration: Duration,
    reset_after: Duration,
    disabled: bool,
    on_download: Option<Download>,
    on_done: Option<super::base::Then>,
}
impl DownloadMorphButton {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            done: "Saved".into(),
            tone: CapTone::Navy,
            duration: Duration::from_millis(1600),
            reset_after: Duration::from_millis(1800),
            disabled: false,
            on_download: None,
            on_done: None,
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
    /// How long it takes without [`DownloadMorphButton::on_download`], which only shows the way.
    pub fn duration(mut self, duration: Duration) -> Self {
        self.duration = duration;
        self
    }
    /// How long it says that it is done. Zero keeps it there.
    pub fn reset_after(mut self, after: Duration) -> Self {
        self.reset_after = after;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    /// The download itself. Tell the report how far it is; the task says whether it went well.
    pub fn on_download(mut self, work: impl Fn(DownloadReport, &mut Window, &mut App) -> Task<bool> + 'static) -> Self {
        self.on_download = Some(Rc::new(work));
        self
    }
    pub fn on_done(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_done = Some(Rc::new(then));
        self
    }
}
fn finish(state: Entity<Morph>, after: Duration, then: Option<super::base::Then>, window: &mut Window, cx: &mut App) {
    let back = (!after.is_zero()).then(|| {
        let state = state.clone();
        window.spawn(cx, async move |cx| {
            cx.background_executor().timer(after).await;
            cx.update(|_, cx| Morph::go(&state, Phase::Idle, 0., cx)).ok();
        })
    });
    state.update(cx, |m, _| m.wait = back);
    Morph::go(&state, Phase::Done, 1., cx);
    if let Some(then) = then {
        then(window, cx)
    }
}
impl RenderOnce for DownloadMorphButton {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let state = window.use_keyed_state((self.id.clone(), "morph"), cx, |_, _| Morph::default());
        let (phase, mut share) = {
            let m = state.read(cx);
            (m.phase, m.share)
        };
        let loading = matches!(phase, Phase::Loading(_));
        let done = phase == Phase::Done;
        if let Phase::Loading(Some(from)) = phase {
            let passed = cx.background_executor().now().saturating_duration_since(from).as_secs_f32();
            let part = (passed / self.duration.as_secs_f32().max(0.001)).min(1.);
            share = 1. - (1. - part).powf(2.2);
            if part >= 1. || cx.reduce_motion() && passed > 0.35 {
                let (state, after, then) = (state.clone(), self.reset_after, self.on_done.clone());
                window.defer(cx, move |window, cx| {
                    if matches!(state.read(cx).phase, Phase::Loading(_)) {
                        finish(state, after, then, window, cx)
                    }
                });
            } else {
                window.request_animation_frame();
            }
        }
        let shown = spring((self.id.clone(), "level"), share, 260., 0.002, window, cx);
        let shown = if phase == Phase::Idle { 0. } else { shown.clamp(0., 1.) };

        let size = PushSize::Usual.measure(&t);
        let paint = (if done { CapTone::Teal } else { self.tone }).paint(&t);
        let press = Press::of(&self.id, window, cx);
        let at = press.at(&self.id, if loading { 0.8 } else { 0. }, window, cx);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let live = !self.disabled && phase == Phase::Idle;

        let open = transition((self.id.clone(), "window"), if loading { 1_f32 } else { 0. }, t.pop(), window, cx);
        let hole = (f32::from(size.round) - 6.).max(1.);
        let window_in_cap = div()
            .absolute()
            .left(px(9.))
            .right(px(9.))
            .top(px(9. + (1. - open) * 8.))
            .bottom(px(9. + (1. - open) * 8.))
            .rounded(px(hole))
            .bg(paint.foot)
            .shadow(slot_shadow())
            .opacity(open)
            .child(
                div()
                    .absolute()
                    .inset(px(3.))
                    .overflow_hidden()
                    .child(div().h_full().w(relative(shown)).rounded(px((hole - 2.).max(1.))).bg(hex(0x1f7672))),
            )
            .into_any_element();
        let face = |name: &'static str, on: bool, from: f32, window: &mut Window, cx: &mut App| {
            let v = transition((self.id.clone(), name), if on { 1_f32 } else { 0. }, t.pop(), window, cx);
            div().flex().items_center().justify_center().gap(px(8.)).relative().top(px(from * (1. - v))).opacity(v)
        };
        let idle = face("idle", phase == Phase::Idle, -12., window, cx)
            .whitespace_nowrap()
            .child(own_icon!("download").size(px(20.)))
            .child(self.label.clone());
        let number = face("number", loading, 12., window, cx)
            .absolute()
            .inset_0()
            .text_color(white())
            .text_size(px(14.))
            .child(format!("{}%", (shown * 100.).round()));
        let mark = tick(self.id.clone(), done, 22., white(), &t, window, cx);
        let saved = face("saved", done, 0., window, cx).absolute().inset_0().whitespace_nowrap().child(mark).child(self.done.clone());
        let content = div().relative().min_w(px(180.)).child(idle).child(number).child(saved);

        let name: SharedString = match phase {
            Phase::Idle => self.label.clone(),
            Phase::Loading(_) => "Downloading".into(),
            Phase::Done => self.done.clone(),
        };
        let (keep, work, after, then) = (state, self.on_download.clone(), self.reset_after, self.on_done.clone());
        let button = gpui_base::Button::new(self.id.clone())
            .track_focus(&focus)
            .accessibility_label(name)
            .disabled(self.disabled)
            .when(live, |d| {
                d.on_click(move |_, window, cx| {
                    let from = work.is_none().then(|| cx.background_executor().now());
                    Morph::go(&keep, Phase::Loading(from), 0., cx);
                    let Some(work) = &work else { return };
                    let task = work(DownloadReport(keep.clone()), window, cx);
                    let (state, then) = (keep.clone(), then.clone());
                    window
                        .spawn(cx, async move |cx| {
                            let well = task.await;
                            cx.update(|window, cx| {
                                if well {
                                    finish(state, after, then, window, cx)
                                } else {
                                    Morph::go(&state, Phase::Idle, 0., cx)
                                }
                            })
                            .ok();
                        })
                        .detach();
                })
            })
            .relative()
            .flex()
            .flex_col()
            .flex_none()
            .pb(px(size.depth))
            .rounded(size.round)
            .text_size(px(size.letters))
            .line_height(px(size.letters * 1.4))
            .font_weight(FontWeight::EXTRA_BOLD)
            .text_color(paint.on)
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .when(live, |d| d.cursor_pointer())
            .children(body(&t, &paint, &size, at, Some(window_in_cap), content))
            .when(ringed, |d| d.child(ring(&t, round(&t, 1.25, 4., 15.), px(3.))));
        press.wire(button, live)
    }
}
