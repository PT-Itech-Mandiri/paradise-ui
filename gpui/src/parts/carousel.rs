use crate::{ButtonSize, ButtonVariant, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{
    AnyElement, App, ElementId, Empty, FontWeight, ImageSource, MouseButton, MouseUpEvent, ObjectFit, Pixels, Role,
    SharedString, Task, Window, div, img, px,
};
use gpui_base::{ElementExt as _, transition};
use std::rc::Rc;
use std::time::Duration;

/// Where to go from `at`, within the slides.
fn to(at: usize, by: isize, count: usize, round: bool) -> usize {
    if count == 0 {
        return 0;
    }
    let next = at as isize + by;
    if round { next.rem_euclid(count as isize) as usize } else { next.clamp(0, count as isize - 1) as usize }
}
#[derive(Default)]
struct State {
    at: usize,
    wide: Pixels,
    /// Where the hand took hold, and how far it has pulled.
    held: Option<Pixels>,
    pull: Pixels,
    over: bool,
    stopped: bool,
    wait: Option<(usize, Task<()>)>,
}
#[derive(Clone)]
struct Pulled(ElementId);
/// Slides side by side: drag them, press the buttons or use the arrow keys. It only moves by itself when
/// [`Carousel::autoplay`] says so, and waits under the mouse and for a reader who wants less movement.
#[derive(IntoElement)]
pub struct Carousel {
    id: ElementId,
    label: SharedString,
    slides: Vec<AnyElement>,
    show: usize,
    start: usize,
    round: bool,
    autoplay: Option<Duration>,
    pictures: Vec<(ImageSource, SharedString)>,
    on_change: Option<super::base::Give<usize>>,
}
impl Carousel {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            slides: vec![],
            show: 1,
            start: 0,
            round: false,
            autoplay: None,
            pictures: vec![],
            on_change: None,
        }
    }
    /// So many slides are in sight at once.
    pub fn show(mut self, slides: usize) -> Self {
        self.show = slides.max(1);
        self
    }
    /// The slide that is shown first, from 0.
    pub fn start(mut self, at: usize) -> Self {
        self.start = at;
        self
    }
    /// From the last on to the first.
    pub fn round(mut self) -> Self {
        self.round = true;
        self
    }
    /// It goes on by itself after so long.
    pub fn autoplay(mut self, each: Duration) -> Self {
        self.autoplay = Some(each);
        self
    }
    /// A small picture to press for each slide, in their order, instead of the numbers.
    pub fn thumbnail(mut self, source: impl Into<ImageSource>, words: impl Into<SharedString>) -> Self {
        self.pictures.push((source.into(), words.into()));
        self
    }
    pub fn on_change(mut self, then: impl Fn(&usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl ParentElement for Carousel {
    fn extend(&mut self, slides: impl IntoIterator<Item = AnyElement>) {
        self.slides.extend(slides);
    }
}
impl RenderOnce for Carousel {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let start = self.start;
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, move |_, _| State { at: start, ..State::default() });
        let focus = window.use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle()).read(cx).clone();
        let focused = focus.contains_focused(window, cx);
        let keyed = focus.is_focused(window) && window.last_input_was_keyboard();
        let count = self.slides.len();
        let show = self.show;
        // The places it can stand: the last one still fills the box.
        let places = count.saturating_sub(show) + usize::from(count > 0);
        let (at, wide, pull, over, stopped) = {
            let s = state.read(cx);
            (s.at.min(places.saturating_sub(1)), s.wide, s.pull, s.over, s.stopped)
        };
        let round = self.round;
        let then = self.on_change;
        let go: Rc<dyn Fn(usize, &mut Window, &mut App)> = {
            let state = state.clone();
            Rc::new(move |next, window, cx| {
                let changed = state.update(cx, |s, cx| {
                    let changed = s.at != next;
                    (s.at, s.pull, s.held) = (next, px(0.), None);
                    cx.notify();
                    changed
                });
                if changed && let Some(then) = &then {
                    then(&next, window, cx)
                }
            })
        };
        let runs = self.autoplay.filter(|_| places > 1 && !over && !focused && !stopped && !cx.reduce_motion());
        match runs {
            Some(each) if state.read(cx).wait.as_ref().is_none_or(|w| w.0 != at) => {
                let go = go.clone();
                let next = if at + 1 >= places { 0 } else { at + 1 };
                let task = window.spawn(cx, async move |cx| {
                    cx.background_executor().timer(each).await;
                    // A window that has closed meanwhile has nothing to turn.
                    cx.update(|window, cx| go(next, window, cx)).ok();
                });
                state.update(cx, |s, _| s.wait = Some((at, task)));
            }
            None => state.update(cx, |s, _| s.wait = None),
            _ => {}
        }
        let gap = px(12.);
        let slide = if wide > px(0.) { (wide - gap * (show - 1) as f32) / show as f32 } else { px(0.) };
        let place = transition((self.id.clone(), "place"), (slide + gap) * at as f32, t.glide(), window, cx);
        let track = div()
            .relative()
            .flex()
            .items_stretch()
            .gap(gap)
            .left(pull - place)
            .children(self.slides.into_iter().enumerate().map(|(i, one)| {
                div()
                    .id(("slide", i))
                    .role(Role::Group)
                    .aria_label(SharedString::from(format!("Slide {} of {count}", i + 1)))
                    .flex()
                    .flex_col()
                    .flex_none()
                    .map(|d| if wide > px(0.) { d.w(slide) } else { d.w_full() })
                    .child(one)
            }));
        let (measure, press, pull_state, drop_state) = (state.clone(), state.clone(), state.clone(), state.clone());
        let (key, drag_key) = (self.id.clone(), self.id.clone());
        let let_go: Rc<dyn Fn(&mut Window, &mut App)> = {
            let go = go.clone();
            Rc::new(move |window, cx| {
                let s = drop_state.read(cx);
                if s.held.is_none() {
                    return;
                }
                let far = s.pull;
                let by = if far < -px(40.) { 1 } else if far > px(40.) { -1 } else { 0 };
                go(to(at, by, places, false), window, cx)
            })
        };
        let up = let_go.clone();
        let viewport = div()
            .id((self.id.clone(), "viewport"))
            .relative()
            .overflow_hidden()
            .w_full()
            .rounded(s.r_box)
            .child(track)
            .on_prepaint(move |b, window, cx| {
                let moved = measure.update(cx, |s, _| std::mem::replace(&mut s.wide, b.size.width) != b.size.width);
                if moved {
                    let measure = measure.clone();
                    window.on_next_frame(move |_, cx| measure.update(cx, |_, cx| cx.notify()));
                }
            })
            .on_mouse_down(MouseButton::Left, move |e, _, cx| {
                press.update(cx, |s, _| (s.held, s.pull) = (Some(e.position.x), px(0.)))
            })
            .on_drag(Pulled(key), |_, _, _, cx| cx.new(|_| Empty))
            .on_drag_move::<Pulled>(move |e, _, cx| {
                if e.drag(cx).0 != drag_key {
                    return;
                }
                let x = e.event.position.x;
                pull_state.update(cx, |s, cx| {
                    if let Some(from) = s.held {
                        s.pull = x - from;
                        cx.notify();
                    }
                })
            })
            .on_mouse_up(MouseButton::Left, move |_: &MouseUpEvent, window, cx| up(window, cx))
            .on_mouse_up_out(MouseButton::Left, move |_, window, cx| let_go(window, cx));
        let arrow = |name: &'static str, icon: Icon, words: &'static str, by: isize| {
            let go = go.clone();
            let next = to(at, by, places, round);
            IconButton::new((self.id.clone(), name), icon, words)
                .variant(ButtonVariant::Outline)
                .size(ButtonSize::Small)
                .disabled(places < 2 || next == at)
                .on_click(move |_, window, cx| go(next, window, cx))
        };
        let pages = (self.pictures.is_empty() && places > 1).then(|| {
            div().flex().flex_wrap().justify_center().gap(px(4.)).children((0..places).map(|i| {
                let on = i == at;
                let go = go.clone();
                let press: super::base::Then = Rc::new(move |window, cx| go(i, window, cx));
                let id: ElementId = (self.id.clone(), SharedString::from(format!("page-{i}"))).into();
                let (button, ringed) =
                    super::base::pressable(&id, format!("Slide {}", i + 1), false, Some(press), window, cx);
                button
                    .justify_center()
                    .h(m.h_sm)
                    .min_w(m.h_sm)
                    .rounded(s.r_control)
                    .border_2()
                    .border_color(if ringed { c.ring } else { gpui::transparent_black() })
                    .text_size(m.fs_small)
                    .font_weight(FontWeight::SEMIBOLD)
                    .when(on, |d| d.bg(c.secondary).text_color(c.secondary_foreground).aria_selected(true))
                    .when(!on, |d| d.hover(|d| d.bg(c.accent)))
                    .child((i + 1).to_string())
            }))
        });
        let pictures = (!self.pictures.is_empty()).then(|| {
            div().id((self.id.clone(), "pictures")).flex().justify_center().gap(px(8.)).overflow_x_scroll().children(
                self.pictures.into_iter().enumerate().map(|(i, (source, words))| {
                    let go = go.clone();
                    let press: super::base::Then =
                        Rc::new(move |window, cx| go(i.min(places.saturating_sub(1)), window, cx));
                    let id: ElementId = (self.id.clone(), SharedString::from(format!("picture-{i}"))).into();
                    let (button, ringed) = super::base::pressable(&id, format!("Show {words}"), false, Some(press), window, cx);
                    button
                        .flex_none()
                        .size(px(56.))
                        .overflow_hidden()
                        .rounded(s.r_control)
                        .border_2()
                        .border_color(if ringed { c.ring } else if i == at { c.primary } else { c.edge })
                        .bg(c.muted)
                        .when(i != at, |d| d.opacity(0.6).hover(|d| d.opacity(1.)))
                        .child(img(source).size_full().object_fit(ObjectFit::Cover).rounded(s.r_control))
                }),
            )
        });
        let play = self.autoplay.map(|_| {
            let state = state.clone();
            IconButton::new(
                (self.id.clone(), "play"),
                if stopped { Icon::PlayerPlay } else { Icon::PlayerPause },
                if stopped { "Start the slides" } else { "Stop the slides" },
            )
            .size(ButtonSize::Small)
            .on_click(move |_, _, cx| {
                state.update(cx, |s, cx| {
                    s.stopped = !s.stopped;
                    cx.notify();
                })
            })
        });
        let bar = div()
            .flex()
            .items_center()
            .justify_center()
            .gap(px(8.))
            .child(arrow("back", Icon::ChevronLeft, "Previous slide", -1))
            .children(pages)
            .child(arrow("on", Icon::ChevronRight, "Next slide", 1))
            .children(play);
        let hover = state.clone();
        let keys = go.clone();
        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label)
            .track_focus(&focus.tab_stop(true))
            .flex()
            .flex_col()
            .gap(px(12.))
            .w_full()
            .min_w_0()
            .rounded(s.r_box)
            .border_2()
            .border_color(if keyed { c.ring } else { gpui::transparent_black() })
            .on_hover(move |is, _, cx| {
                hover.update(cx, |s, cx| {
                    s.over = *is;
                    cx.notify();
                })
            })
            .on_key_down(move |e, window, cx| {
                let next = match e.keystroke.key.as_str() {
                    "left" => to(at, -1, places, round),
                    "right" => to(at, 1, places, round),
                    "home" => 0,
                    "end" => places.saturating_sub(1),
                    _ => return,
                };
                cx.stop_propagation();
                keys(next, window, cx)
            })
            .child(viewport)
            .children(pictures)
            .child(bar)
    }
}
#[cfg(test)]
mod tests {
    use super::to;
    #[test]
    fn the_ends_hold_unless_it_goes_round() {
        assert_eq!((to(0, -1, 3, false), to(2, 1, 3, false)), (0, 2));
        assert_eq!((to(0, -1, 3, true), to(2, 1, 3, true)), (2, 0));
        assert_eq!(to(0, 1, 0, true), 0);
    }
}
