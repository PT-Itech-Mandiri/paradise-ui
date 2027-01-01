use super::key_paint::{CapTone, Press, tick};
use super::push_button::{PushSize, body};
use crate::Theme;
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, SharedString, Task, Window, div, px, relative, white};
use std::rc::Rc;
use std::time::{Duration, Instant};

#[derive(Default)]
struct Holding {
    /// When the hand went down, and how full it was then.
    from: Option<(Instant, f32)>,
    level: f32,
    done: bool,
    back: Option<Task<()>>,
}

/// For what cannot be undone. Hold it and it fills, let go and it runs empty.
#[derive(IntoElement)]
pub struct HoldButton {
    id: ElementId,
    label: SharedString,
    done: SharedString,
    time: Duration,
    tone: CapTone,
    size: PushSize,
    disabled: bool,
    on_confirm: Option<super::base::Then>,
}
impl HoldButton {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            done: "Done".into(),
            time: Duration::from_millis(1100),
            tone: CapTone::Red,
            size: PushSize::Usual,
            disabled: false,
            on_confirm: None,
        }
    }
    /// What it says when it is through.
    pub fn done(mut self, done: impl Into<SharedString>) -> Self {
        self.done = done.into();
        self
    }
    /// How long it has to be held.
    pub fn time(mut self, time: Duration) -> Self {
        self.time = time;
        self
    }
    pub fn tone(mut self, tone: CapTone) -> Self {
        self.tone = tone;
        self
    }
    pub fn size(mut self, size: PushSize) -> Self {
        self.size = size;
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
}
impl RenderOnce for HoldButton {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let state = window.use_keyed_state((self.id.clone(), "holding"), cx, |_, _| Holding::default());
        let size = self.size.measure(&t);
        let paint = self.tone.paint(&t);
        let press = Press::of(&self.id, window, cx);
        let done = state.read(cx).done;
        let live = !self.disabled && !done;
        let at = press.at(&self.id, 0., window, cx);
        let now = cx.background_executor().now();

        // While held the clock fills it, let go a spring empties it from where it is.
        let held = live && press.held;
        let level = if done {
            1.
        } else if held {
            let (since, from) = state.update(cx, |s, _| *s.from.get_or_insert((now, s.level)));
            let level = (from + now.saturating_duration_since(since).as_secs_f32() / self.time.as_secs_f32()).min(1.);
            hold((self.id.clone(), "level"), level, 0., window, cx);
            window.request_animation_frame();
            level
        } else {
            if state.read(cx).from.is_some() {
                state.update(cx, |s, _| s.from = None);
            }
            spring((self.id.clone(), "level"), 0., 170., 0.002, window, cx)
        };
        state.update(cx, |s, _| s.level = level);
        if held && level >= 1. {
            let (state, then) = (state.clone(), self.on_confirm.clone());
            window.defer(cx, move |window, cx| {
                if state.read(cx).done {
                    return;
                }
                let after = state.clone();
                let back = window.spawn(cx, async move |cx| {
                    cx.background_executor().timer(Duration::from_millis(1700)).await;
                    cx.update(|_, cx| {
                        after.update(cx, |s, cx| {
                            (s.done, s.from, s.level) = (false, None, 0.);
                            cx.notify();
                        })
                    })
                    .ok();
                });
                state.update(cx, |s, cx| {
                    (s.done, s.from, s.back) = (true, None, Some(back));
                    cx.notify();
                });
                if let Some(then) = &then {
                    then(window, cx)
                }
            });
        }

        let (focus, ringed) = focus_of(&self.id, window, cx);
        let bar = div()
            .absolute()
            .inset_0()
            .rounded(size.round)
            .overflow_hidden()
            .when(level > 0.005, |d| {
                d.child(
                    div()
                        .absolute()
                        .top_0()
                        .bottom_0()
                        .left_0()
                        .w(relative(level.clamp(0., 1.)))
                        .rounded(size.round)
                        .bg(paint.wall)
                        .border_r_3()
                        .border_color(paint.foot),
                )
            })
            .into_any_element();
        // What it says now and what it says at the end lie on each other, so it keeps its width.
        let first = div().flex().justify_center().whitespace_nowrap().child(self.label.clone()).when(done, |d| d.opacity(0.));
        let mark = tick(self.id.clone(), done, size.letters * 1.4, white(), &t, window, cx);
        let last = div()
            .absolute()
            .inset_0()
            .flex()
            .items_center()
            .justify_center()
            .gap(px(8.))
            .whitespace_nowrap()
            .child(mark)
            .child(self.done.clone())
            .when(!done, |d| d.opacity(0.));
        let content = div().relative().child(first).child(last);
        let name: SharedString =
            if done { self.done.clone() } else { format!("{}. Hold to confirm", self.label).into() };
        let button = gpui_base::Button::new(self.id.clone())
            .track_focus(&focus)
            .accessibility_label(name)
            .disabled(self.disabled)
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
            .children(body(&t, &paint, &size, at, Some(bar), content))
            .when(ringed, |d| d.child(ring(&t, size.round, px(3.))));
        press.wire(button, live)
    }
}
