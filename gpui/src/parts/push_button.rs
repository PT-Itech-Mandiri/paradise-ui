use super::key_paint::{CapTone, Paint, Press, ground_shadow, round, tick, wheel};
use crate::Theme;
use crate::colour::shadow;
use crate::icon::Icon;
use crate::motion::cycle;
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{AnyElement, App, Div, ElementId, Entity, FontWeight, Pixels, SharedString, Task, Window, black, div, px, relative, white};
use gpui_base::transition;
use std::rc::Rc;
use std::time::Duration;

/// How large a [`PushButton`] and its relatives are.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum PushSize {
    Small,
    #[default]
    Usual,
    Large,
}
/// What a [`PushButton`] is doing.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum PushState {
    #[default]
    Idle,
    /// It stays down and a wheel turns.
    Busy,
    /// It comes up teal with a tick.
    Done,
}
/// Work that a button waits for. It says whether it went well.
pub(super) type Work = Rc<dyn Fn(&mut Window, &mut App) -> Task<bool>>;

/// The measures of a size: high, least wide, room left and right, room between, depth, corner, letters.
pub(super) struct Measure {
    pub high: f32,
    pub wide: f32,
    pub pad: f32,
    pub gap: f32,
    pub depth: f32,
    pub round: Pixels,
    pub letters: f32,
}
impl PushSize {
    pub(super) fn measure(self, t: &Theme) -> Measure {
        let (high, wide, pad, gap, depth, letters, corner) = match self {
            Self::Small => (36., 36., 14., 6., 5., 13., (1., 3., 11.)),
            Self::Usual => (48., 48., 22., 8., 7., 15., (1.25, 4., 15.)),
            Self::Large => (60., 60., 32., 10., 9., 18., (1.6, 5., 19.)),
        };
        Measure { high, wide, pad, gap, depth, letters, round: round(t, corner.0, corner.1, corner.2) }
    }
}
/// What a cap is made of: a soft shadow on the ground, the side, and the matte top with what lies in it. `at` is how far
/// it is down.
pub(super) fn body(t: &Theme, paint: &Paint, size: &Measure, at: f32, under: Option<AnyElement>, content: Div) -> [AnyElement; 3] {
    let ground = div()
        .absolute()
        .left(px(2.))
        .right(px(2.))
        .bottom_0()
        .h(relative(0.5))
        .rounded(size.round)
        .shadow(ground_shadow(t, (1. - at * 0.6).max(0.)));
    let side = div()
        .absolute()
        .left_0()
        .right_0()
        .top(relative(0.25))
        .bottom_0()
        .rounded(size.round)
        .bg(paint.wall)
        .shadow(vec![shadow(0., -2., 0., 0., paint.foot, true)]);
    let top = div()
        .relative()
        .top(px(size.depth * at * 0.86))
        .flex()
        .items_center()
        .justify_center()
        .w_full()
        .h(px(size.high))
        .min_w(px(size.wide))
        .px(px(size.pad))
        .rounded(size.round)
        .bg(paint.cap)
        .shadow(vec![shadow(0., 1., 0., 0., paint.rim, true), shadow(0., -2., 0., 0., paint.dim, true)])
        .children(under)
        .child(content)
        .child(div().absolute().inset_0().rounded(size.round).bg(black().opacity(0.14 * at.clamp(0., 1.))));
    [ground.into_any_element(), side.into_any_element(), top.into_any_element()]
}

#[derive(Default)]
struct Own {
    state: PushState,
    run: Option<Task<()>>,
}

/// A button with a depth. It goes down under the finger and comes up on a spring. With [`PushButton::work`] it stays down
/// while a wheel turns, and comes up with a tick.
#[derive(IntoElement)]
pub struct PushButton {
    id: ElementId,
    label: SharedString,
    tone: CapTone,
    size: PushSize,
    icon: Option<Icon>,
    square: bool,
    state: Option<PushState>,
    full: bool,
    pub(super) inert: bool,
    disabled: bool,
    on_click: Option<super::base::Then>,
    work: Option<Work>,
    turned: Option<bool>,
}
impl PushButton {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            tone: CapTone::Red,
            size: PushSize::Usual,
            icon: None,
            square: false,
            state: None,
            full: false,
            inert: false,
            disabled: false,
            on_click: None,
            work: None,
            turned: None,
        }
    }
    pub fn tone(mut self, tone: CapTone) -> Self {
        self.tone = tone;
        self
    }
    pub fn size(mut self, size: PushSize) -> Self {
        self.size = size;
        self
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    /// Only the icon, as wide as it is high. The label is still read aloud.
    pub fn square(mut self) -> Self {
        self.square = true;
        self
    }
    /// As wide as what is around it.
    pub fn full(mut self) -> Self {
        self.full = true;
        self
    }
    /// Kept from outside. Without it [`PushButton::work`] sets it.
    pub fn state(mut self, state: PushState) -> Self {
        self.state = Some(state);
        self
    }
    /// For a button that stays down: on or off, for a screen reader.
    pub fn pressed(mut self, on: bool) -> Self {
        self.turned = Some(on);
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_click(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_click = Some(Rc::new(then));
        self
    }
    /// A press starts this. The button is busy until the task is through, and shows a tick when it says `true`.
    pub fn work(mut self, work: impl Fn(&mut Window, &mut App) -> Task<bool> + 'static) -> Self {
        self.work = Some(Rc::new(work));
        self
    }
}
fn run(own: Entity<Own>, work: Work, window: &mut Window, cx: &mut App) {
    let task = work(window, cx);
    let after = own.clone();
    let wait = window.spawn(cx, async move |cx| {
        let state = if task.await { PushState::Done } else { PushState::Idle };
        cx.update(|_, cx| after.update(cx, |o, cx| (o.state, _) = (state, cx.notify()))).ok();
        cx.background_executor().timer(Duration::from_millis(1500)).await;
        cx.update(|_, cx| after.update(cx, |o, cx| (o.state, _) = (PushState::Idle, cx.notify()))).ok();
    });
    own.update(cx, |o, cx| {
        (o.state, o.run) = (PushState::Busy, Some(wait));
        cx.notify();
    });
}
/// One face of what a cap says, lying on the others. It slides and fades as it comes and goes.
fn face(id: &ElementId, name: &'static str, on: bool, from: f32, t: &Theme, window: &mut Window, cx: &mut App) -> Div {
    let at = transition((id.clone(), name), if on { 1_f32 } else { 0. }, t.pop(), window, cx);
    div().flex().items_center().justify_center().relative().top(px(from * (1. - at))).opacity(at)
}
impl RenderOnce for PushButton {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let own = window.use_keyed_state((self.id.clone(), "own"), cx, |_, _| Own::default());
        let state = self.state.unwrap_or(own.read(cx).state);
        let size = self.size.measure(&t);
        let live = !self.disabled && !self.inert && state != PushState::Busy;
        let press = Press::of(&self.id, window, cx);
        let at = press.at(&self.id, if state == PushState::Busy { 0.72 } else { 0. }, window, cx);
        let paint = (if state == PushState::Done { CapTone::Teal } else { self.tone }).paint(&t);
        let (focus, ringed) = focus_of(&self.id, window, cx);

        let mut words = div()
            .flex()
            .items_center()
            .gap(px(size.gap))
            .when_some(self.icon, |d, icon| d.child(icon.size(px(size.letters * 1.3))));
        if !self.square {
            words = words.child(div().whitespace_nowrap().child(self.label.clone()));
        }
        let idle = face(&self.id, "idle", state == PushState::Idle, -12., &t, window, cx).child(words);
        let mut busy = face(&self.id, "busy", state == PushState::Busy, 12., &t, window, cx).absolute().inset_0();
        if state == PushState::Busy {
            let turned = cycle((self.id.clone(), "wheel"), Duration::from_millis(1600), window, cx);
            let size = px(size.letters * 1.55);
            // Slow breathing instead of turning with less movement: a wheel that stands still says that it hangs.
            busy = if cx.reduce_motion() {
                let faint = 0.5 + (turned * std::f32::consts::TAU).cos().abs() / 2.;
                busy.child(wheel(size, paint.on.opacity(faint), 0.))
            } else {
                busy.child(wheel(size, paint.on, turned))
            };
        }
        let mark = tick(self.id.clone(), state == PushState::Done, size.letters * 1.6, white(), &t, window, cx);
        let done = face(&self.id, "done", state == PushState::Done, 0., &t, window, cx).absolute().inset_0().child(mark);
        let content = div().relative().child(idle).child(busy).child(done);

        let (click, work, keep) = (self.on_click.clone(), self.work.clone(), own);
        let then: Option<super::base::Then> = (live && (click.is_some() || work.is_some())).then(|| {
            Rc::new(move |window: &mut Window, cx: &mut App| {
                if let Some(click) = &click {
                    click(window, cx)
                }
                if let Some(work) = &work {
                    run(keep.clone(), work.clone(), window, cx)
                }
            }) as super::base::Then
        });
        let label: SharedString = match state {
            PushState::Idle => self.label.clone(),
            PushState::Busy => format!("{}, working", self.label).into(),
            PushState::Done => format!("{}, done", self.label).into(),
        };
        let button = gpui_base::Button::new(self.id.clone())
            .track_focus(&focus)
            .tab_stop(!self.inert)
            .accessibility_label(label)
            .disabled(self.disabled)
            .when_some(then, |d, then| d.on_click(move |_, window, cx| then(window, cx)))
            .when_some(self.turned, |d, on| d.aria_toggled(if on { gpui::Toggled::True } else { gpui::Toggled::False }))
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
            .when(self.full, |d| d.w_full())
            .when(self.square, |d| d.w(px(size.high)))
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .when(live, |d| d.cursor_pointer())
            .children(body(&t, &paint, &size, at, None, content))
            .when(ringed, |d| d.child(ring(&t, size.round, px(3.))));
        press.wire(button, live)
    }
}
