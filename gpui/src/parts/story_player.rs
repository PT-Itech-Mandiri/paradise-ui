use super::base::pressable;
use super::show_kit::{follow, hand_of, take};
use crate::motion::{hold, spring};
use crate::skin::ring;
use crate::{Dialog, DialogState, Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Entity, FontWeight, Pixels, Role, SharedString, Size, Window, div, px, relative, size};
use std::rc::Rc;
use std::time::{Duration, Instant};

/// A press of this long holds the page, a shorter one goes on.
const HOLD: Duration = Duration::from_millis(220);
type Then = Rc<dyn Fn(&mut Window, &mut App)>;

/// One full page of a [`StoryPlayer`].
#[derive(Clone)]
pub struct Story {
    title: SharedString,
    page: Rc<dyn Fn(Size<Pixels>, bool) -> AnyElement>,
    seconds: f32,
}
impl Story {
    /// `title` is read aloud and written above the page. The page is drawn to fill `size`; the second word says whether it
    /// has been reached, for what begins only then.
    pub fn new<E: IntoElement>(title: impl Into<SharedString>, page: impl Fn(Size<Pixels>, bool) -> E + 'static) -> Self {
        Self { title: title.into(), page: Rc::new(move |s, seen| page(s, seen).into_any_element()), seconds: 5. }
    }
    /// How long it stays. 5 unless you say otherwise.
    pub fn seconds(mut self, seconds: f32) -> Self {
        self.seconds = seconds;
        self
    }
}
/// Full pages over the window that follow each other by themselves, each with a bar that fills. Press on the right to go on
/// and on the left to go back, hold to keep a page, pull it down to close. Arrow keys, space and Escape do the same. With less
/// movement nothing goes on by itself. It keeps the page itself; with `index` you keep it, and `on_change` says which it should be.
#[derive(IntoElement)]
pub struct StoryPlayer {
    state: Entity<DialogState>,
    label: SharedString,
    stories: Vec<Story>,
    index: Option<usize>,
    on_change: Option<Rc<dyn Fn(&usize, &mut Window, &mut App)>>,
    on_end: Option<Then>,
}
impl StoryPlayer {
    /// Open it with its [`DialogState`].
    pub fn new(state: &Entity<DialogState>, label: impl Into<SharedString>, stories: Vec<Story>) -> Self {
        Self { state: state.clone(), label: label.into(), stories, index: None, on_change: None, on_end: None }
    }
    pub fn index(mut self, index: usize) -> Self {
        self.index = Some(index);
        self
    }
    pub fn on_change(mut self, then: impl Fn(&usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
    /// The last page has had its time. It closes as well.
    pub fn on_end(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_end = Some(Rc::new(then));
        self
    }
}
#[derive(Default)]
struct Clock {
    page: Option<usize>,
    passed: Duration,
    seen: Option<Instant>,
    paused: bool,
    was_open: bool,
    /// The page, where the caller does not keep it.
    own: usize,
}
impl RenderOnce for StoryPlayer {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let s = &t.shape;
        let id = ElementId::from(("story", self.state.entity_id()));
        let open = self.state.read(cx).is_open();
        let clock = window.use_keyed_state((id.clone(), "clock"), cx, |_, _| Clock::default());
        let n = self.stories.len();
        let at = self.index.unwrap_or(clock.read(cx).own).min(n.saturating_sub(1));
        let hand = hand_of(id.clone(), window, cx);
        let grip = hand.read(cx).grip;
        let calm = cx.reduce_motion();
        let now = cx.background_executor().now();
        let seconds = self.stories.get(at).map_or(5., |s| s.seconds);
        let long = Duration::from_secs_f32(seconds.max(0.1));
        let (passed, paused, over) = clock.update(cx, |k, _| {
            if !open {
                (k.was_open, k.seen) = (false, None);
                return (Duration::ZERO, false, false);
            }
            if !k.was_open {
                (k.was_open, k.paused, k.page) = (true, false, None);
            }
            if k.page != Some(at) {
                (k.page, k.passed, k.seen) = (Some(at), Duration::ZERO, None);
            }
            let stands = k.paused || grip.is_some() || calm;
            let step = k.seen.map_or(Duration::ZERO, |seen| now.saturating_duration_since(seen));
            let was = k.passed;
            if !stands {
                k.passed = (k.passed + step).min(long);
            }
            k.seen = Some(now);
            (k.passed, k.paused, was < long && k.passed >= long)
        });
        let go: Rc<dyn Fn(isize, &mut Window, &mut App)> = {
            let (state, clock, change, end) = (self.state.clone(), clock.clone(), self.on_change, self.on_end);
            Rc::new(move |by, window, cx| {
                let to = at as isize + by;
                if to >= n as isize {
                    if let Some(end) = &end {
                        end(window, cx)
                    }
                    clock.update(cx, |k, _| k.own = 0);
                    return state.update(cx, |d, cx| d.close(window, cx));
                }
                // At the first page it begins again.
                if to < 0 {
                    return clock.update(cx, |k, cx| {
                        k.passed = Duration::ZERO;
                        cx.notify();
                    });
                }
                clock.update(cx, |k, cx| {
                    k.own = to as usize;
                    cx.notify();
                });
                if let Some(change) = &change {
                    change(&(to as usize), window, cx)
                }
            })
        };
        if over {
            let go = go.clone();
            window.defer(cx, move |window, cx| go(1, window, cx));
        }
        if open && !paused && grip.is_none() && !calm && passed < long {
            window.request_animation_frame();
        }
        let view = window.viewport_size();
        let narrow = view.width < px(640.);
        let header = 68.;
        let (pw, ph) = if narrow {
            (f32::from(view.width), f32::from(view.height) - header)
        } else {
            let ph = (f32::from(view.height) - 48. - header).min(760. - header).max(100.);
            (ph * 9. / 16., ph)
        };
        let page_size = size(px(pw), px(ph));
        // Which page is over the window, on its way from one to the next.
        let pos = spring((id.clone(), "pos"), at as f32, 220., 0.002, window, cx);
        let pull = grip.filter(|g| g.moved && !calm && g.by().1.abs() >= g.by().0.abs()).map(|g| {
            let y = g.by().1;
            if y > 0. { y } else { y * 0.15 }
        });
        let y = if let Some(y) = pull {
            hold((id.clone(), "pull"), y, 0., window, cx);
            y
        } else {
            spring((id.clone(), "pull"), 0_f32, 260., 0.3, window, cx)
        };
        let shrink = (y.abs() / 2600.).min(0.12);
        let cream: gpui::Hsla = gpui::rgb(0xf4f1ea).into();
        let night: gpui::Hsla = gpui::rgb(0x14121e).into();
        let round = if narrow { px(0.) } else { s.r_box.min(px(18.)) };
        let button = |name: &'static str, icon: Icon, label: &str, off: bool, then: Then, window: &mut Window, cx: &mut App| {
            let bid = ElementId::from((id.clone(), name));
            let (one, ringed) = pressable(&bid, label.to_string(), off, Some(then), window, cx);
            one.relative()
                .justify_center()
                .size(px(36.))
                .rounded(s.r_control)
                .hover(move |d| d.bg(cream.opacity(0.14)))
                .when(off, |d| d.opacity(0.4))
                .child(icon.colour(cream))
                .when(ringed, |d| d.child(ring(&t, s.r_control, px(1.))))
        };
        let by = |way: isize| -> Then {
            let go = go.clone();
            Rc::new(move |window, cx| go(way, window, cx))
        };
        let flip: Then = {
            let clock = clock.clone();
            Rc::new(move |_, cx| {
                clock.update(cx, |k, cx| {
                    k.paused = !k.paused;
                    cx.notify();
                })
            })
        };
        let shut: Then = {
            let state = self.state.clone();
            Rc::new(move |window, cx| state.update(cx, |d, cx| d.close(window, cx)))
        };
        let story = self.stories.get(at);
        let title = story.map(|s| s.title.clone()).unwrap_or_default();
        let bars = div().flex().gap(px(4.)).children((0..n).map(|i| {
            let part = match i.cmp(&at) {
                std::cmp::Ordering::Less => 1.,
                std::cmp::Ordering::Equal if calm => 1.,
                std::cmp::Ordering::Equal => (passed.as_secs_f32() / long.as_secs_f32()).min(1.),
                std::cmp::Ordering::Greater => 0.,
            };
            div()
                .flex_1()
                .min_w_0()
                .h(px(4.))
                .rounded_full()
                .bg(cream.opacity(0.3))
                .child(div().h_full().w(relative(part)).rounded_full().bg(cream))
        }));
        let head = div()
            .flex()
            .flex_col()
            .flex_none()
            .h(px(header))
            .gap(px(4.))
            .px(if narrow { px(12.) } else { px(0.) })
            .pt(if narrow { px(12.) } else { px(0.) })
            .text_color(cream)
            .child(bars)
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(4.))
                    .child(div().flex_1().min_w_0().truncate().font_weight(FontWeight::SEMIBOLD).child(title.clone()))
                    .when(!calm, |d| {
                        let (icon, words) =
                            if paused { (Icon::PlayerPlay, "Go on") } else { (Icon::PlayerPause, "Pause") };
                        d.child(button("pause", icon, words, false, flip.clone(), window, cx))
                    })
                    .child(button("close", Icon::X, "Close", false, shut.clone(), window, cx)),
            );
        let first = pos.floor().max(0.) as usize;
        let pages: Vec<_> = (first..=(pos.ceil().max(0.) as usize).min(n.saturating_sub(1)))
            .filter_map(|i| {
                let story = self.stories.get(i)?;
                let off = i as f32 - pos;
                // The next one comes over this one from the side, and leaves the same way when one goes back.
                let x = if off > 0. { off * pw } else { off * pw * 0.25 };
                Some(
                    div()
                        .absolute()
                        .left(px(x))
                        .top_0()
                        .w(px(pw))
                        .h(px(ph))
                        .bg(t.colours.card)
                        .text_color(t.colours.card_foreground)
                        .child((story.page)(page_size, i <= at)),
                )
            })
            .collect();
        let (let_go, left) = (go.clone(), shut.clone());
        let origin = f32::from(view.width) / 2. - pw / 2.;
        let stage = take(
            div()
                .id((id.clone(), "pages"))
                .role(Role::Group)
                .aria_label(format!("{title}, {} of {n}", at + 1))
                .relative()
                .w(px(pw))
                .h(px(ph))
                .overflow_hidden()
                .rounded(round)
                .bg(night)
                .cursor_pointer()
                .children(pages),
            &hand,
            0,
        )
        .child(follow(&hand, move |_, g, window, cx| {
            let (dx, dy) = g.by();
            let side = dx.abs() > dy.abs();
            if g.moved {
                if !side && dy + g.speed.1 * 0.15 > 130. {
                    left(window, cx)
                } else if side && dx.abs() > 40. {
                    let_go(if dx < 0. { 1 } else { -1 }, window, cx)
                }
                return;
            }
            if cx.background_executor().now().saturating_duration_since(g.since) <= HOLD {
                let x = f32::from(g.at.x) - origin;
                let_go(if x < pw / 3. { -1 } else { 1 }, window, cx)
            }
        }));
        let (keys, space) = (go.clone(), flip);
        let column = div()
            .flex()
            .flex_col()
            .relative()
            .top(px(y))
            .w(px(pw * (1. - shrink)))
            .child(head)
            .child(stage);
        let side = |name: &'static str, icon, words: &'static str, off, way, window: &mut Window, cx: &mut App| {
            button(name, icon, words, off, by(way), window, cx)
        };
        let next = if at + 1 < n { "Next page" } else { "Close the stories" };
        let body = div()
            .id((id.clone(), "body"))
            .w(view.width)
            .h(view.height)
            .flex()
            .items_center()
            .justify_center()
            .gap(px(16.))
            .overflow_hidden()
            .bg(if narrow { night } else { gpui::Hsla::from(gpui::rgb(0x14121e)).opacity(0.9) })
            .on_key_down(move |e, window, cx| {
                match e.keystroke.key.as_str() {
                    "right" => keys(1, window, cx),
                    "left" => keys(-1, window, cx),
                    "space" => space(window, cx),
                    _ => return,
                }
                cx.stop_propagation();
            })
            .when(!narrow, |d| d.child(side("back", Icon::ChevronLeft, "Page before", at == 0, -1, window, cx)))
            .child(column)
            .when(!narrow, |d| d.child(side("on", Icon::ChevronRight, next, false, 1, window, cx)));
        Dialog::new(&self.state, self.label).full().children(open.then_some(body))
    }
}
