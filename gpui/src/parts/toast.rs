use super::alert::Tone;
use crate::float::sheet;
use crate::{Button, ButtonSize, ButtonVariant, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{App, Context, ElementId, Entity, FontWeight, Global, Pixels, Render, Role, SharedString, Task, WeakEntity, Window, WindowId, deferred, div, px};
use gpui_base::motion::PresencePhase;
use gpui_base::{ElementExt as _, Presence, TOP_PRIORITY, transition};
use std::collections::HashMap;
use std::rc::Rc;
use std::time::Duration;

const STAYS: Duration = Duration::from_secs(5);
const BEAT: Duration = Duration::from_millis(100);
const SEEN: usize = 4;
const GAP: Pixels = px(12.);
/// How far the next one looks out from behind the first.
const PEEK: Pixels = px(11.);
const WIDTH: Pixels = px(368.);

type Then = Rc<dyn Fn(&mut Window, &mut App)>;
#[derive(Clone, Copy, PartialEq)]
enum Kind {
    Plain,
    Loading,
    Tone(Tone),
}
/// Short news about what somebody just did. It goes by itself after five seconds, not while the pointer is on it.
#[derive(Clone)]
pub struct Toast {
    title: SharedString,
    text: Option<SharedString>,
    kind: Kind,
    action: Option<(SharedString, Then)>,
    stays: bool,
}
impl Toast {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self { title: title.into(), text: None, kind: Kind::Plain, action: None, stays: false }
    }
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    pub fn tone(mut self, tone: Tone) -> Self {
        self.kind = Kind::Tone(tone);
        self
    }
    /// Something goes on. It stays until you put another one in its place with [`toast_again`].
    pub fn loading(mut self) -> Self {
        self.kind = Kind::Loading;
        self.stays = true;
        self
    }
    /// One button, such as "Undo". Pressing it closes the toast.
    pub fn action(mut self, label: impl Into<SharedString>, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.action = Some((label.into(), Rc::new(then)));
        self
    }
    /// Until somebody puts it away.
    pub fn stays(mut self) -> Self {
        self.stays = true;
        self
    }
}
/// The number of a toast, to change or to close it.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct ToastId(usize);

#[derive(Default)]
struct Shelves(HashMap<WindowId, WeakEntity<Shelf>>);
impl Global for Shelves {}

fn shelf(window: &Window, cx: &App) -> Option<Entity<Shelf>> {
    cx.try_global::<Shelves>()?.0.get(&window.window_handle().window_id())?.upgrade()
}
/// Shows it at the bottom of the window. The window has to come from [`crate::open`] or [`crate::root`].
pub fn toast(toast: Toast, window: &mut Window, cx: &mut App) -> ToastId {
    shelf(window, cx).map_or(ToastId(0), |s| s.update(cx, |s, cx| s.put(toast, cx)))
}
/// Puts another one in its place, such as "Sent" after "Sending".
pub fn toast_again(id: ToastId, toast: Toast, window: &mut Window, cx: &mut App) {
    if let Some(s) = shelf(window, cx) {
        s.update(cx, |s, cx| {
            if let Some(one) = s.all.iter_mut().find(|one| one.id == id && one.open) {
                one.left = STAYS;
                one.toast = toast;
                cx.notify();
            } else {
                s.put(toast, cx);
            }
        })
    }
}
pub fn close_toast(id: ToastId, window: &mut Window, cx: &mut App) {
    if let Some(s) = shelf(window, cx) {
        s.update(cx, |s, cx| s.close(id, cx))
    }
}

struct One {
    id: ToastId,
    toast: Toast,
    open: bool,
    /// Until it goes, or until it is gone.
    left: Duration,
    high: Pixels,
}
/// The toasts of one window, the newest last.
pub(crate) struct Shelf {
    all: Vec<One>,
    next: usize,
    over: bool,
    clock: Option<Task<()>>,
}
impl Shelf {
    pub fn new(window: &Window, cx: &mut Context<Self>) -> Self {
        let id = window.window_handle().window_id();
        let this = cx.weak_entity();
        cx.default_global::<Shelves>().0.insert(id, this);
        cx.on_release(move |_, cx| {
            cx.default_global::<Shelves>().0.remove(&id);
        })
        .detach();
        Self { all: vec![], next: 1, over: false, clock: None }
    }
    fn put(&mut self, toast: Toast, cx: &mut Context<Self>) -> ToastId {
        let id = ToastId(self.next);
        self.next += 1;
        self.all.push(One { id, toast, open: true, left: STAYS, high: px(0.) });
        if self.clock.is_none() {
            self.clock = Some(cx.spawn(async move |this, cx| {
                loop {
                    cx.background_executor().timer(BEAT).await;
                    if !this.update(cx, |s, cx| s.tick(cx)).unwrap_or(false) {
                        return;
                    }
                }
            }));
        }
        cx.notify();
        id
    }
    fn close(&mut self, id: ToastId, cx: &mut Context<Self>) {
        let out = Theme::of(cx).shape.t_out + BEAT;
        if let Some(one) = self.all.iter_mut().find(|one| one.id == id && one.open) {
            (one.open, one.left) = (false, out);
            cx.notify();
        }
    }
    /// Says whether there is still something to wait for.
    fn tick(&mut self, cx: &mut Context<Self>) -> bool {
        let mut over = vec![];
        for one in &mut self.all {
            if !one.open || !(self.over || one.toast.stays) {
                one.left = one.left.saturating_sub(BEAT);
            }
            if one.open && one.left.is_zero() {
                over.push(one.id);
            }
        }
        let count = self.all.len();
        self.all.retain(|one| one.open || !one.left.is_zero());
        if self.all.len() != count {
            cx.notify();
        }
        over.into_iter().for_each(|id| self.close(id, cx));
        if self.all.is_empty() {
            (self.clock, self.over) = (None, false);
        }
        !self.all.is_empty()
    }
}
impl Render for Shelf {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        let this = cx.entity();
        // The newest is in front. The ones behind it look out from above it, and stand apart while the pointer is on them.
        let open: Vec<(ToastId, Pixels)> = self.all.iter().rev().filter(|o| o.open).map(|o| (o.id, o.high)).collect();
        let front = open.first().map_or(px(0.), |one| one.1);
        let over = self.over;
        let spread = transition("spread", if over { 1_f32 } else { 0. }, t.glide(), window, cx);
        let reach = open.iter().take(SEEN).fold(px(0.), |sum, one| sum + one.1 + GAP);
        let cards: Vec<_> = self
            .all
            .iter()
            .map(|one| {
                let n = open.iter().position(|o| o.0 == one.id).unwrap_or(0);
                let key = ElementId::from(("toast", one.id.0));
                let at = Presence::new((key.clone(), "come"), one.open)
                    .transition(if one.open { t.boxed() } else { t.out() })
                    .sample(window, cx);
                let behind = transition((key.clone(), "behind"), n as f32, t.boxed(), window, cx);
                let apart = open.iter().take(n).fold(px(0.), |sum, o| sum + o.1 + GAP);
                let apart = transition((key.clone(), "apart"), apart, t.boxed(), window, cx);
                let seen = transition((key, "seen"), if n < SEEN { 1_f32 } else { 0. }, t.fast(), window, cx);
                let leaving = at.phase == PresencePhase::Exiting;
                let rise = PEEK * behind * (1. - spread) + apart * spread;
                let come = if leaving { px(0.) } else { (one.high + px(24.)) * (1. - at.progress) };
                let thin = WIDTH * (0.03 * behind * (1. - spread));
                // Behind the first one only a ground shows: words would stick out above it.
                let words = if n == 0 { 1. } else { spread };
                let measure = this.clone();
                let id = one.id;
                sheet(&t)
                    .id(("toast", id.0))
                    .role(if one.toast.kind == Kind::Tone(Tone::Error) { Role::Alert } else { Role::Status })
                    .aria_label(one.toast.title.clone())
                    .absolute()
                    .right(thin)
                    .w(WIDTH - thin * 2.)
                    .bottom(rise - come)
                    .when(n > 0 && spread < 1. && front > px(0.), |d| {
                        d.h(front + (one.high - front) * spread).overflow_hidden()
                    })
                    .rounded(t.shape.r_pop.min(px(14.)))
                    .opacity(if leaving { at.progress } else { 1. } * seen)
                    .child(
                        self.inside(one, &t)
                            .opacity(words)
                            .on_prepaint(move |b, window, cx| {
                                let line = Theme::of(cx).shape.bw_pop * 2.;
                                let moved = measure.update(cx, |s, _| {
                                    let one = s.all.iter_mut().find(|one| one.id == id)?;
                                    let high = b.size.height + line;
                                    (std::mem::replace(&mut one.high, high) != high).then_some(())
                                });
                                if moved.is_some() {
                                    let again = measure.clone();
                                    window.on_next_frame(move |_, cx| again.update(cx, |_, cx| cx.notify()));
                                }
                            }),
                    )
            })
            .collect();
        let view = window.viewport_size();
        let hand = this.clone();
        deferred(
            div()
                .id("toasts")
                .absolute()
                .right(px(24.).min((view.width - WIDTH) / 2.))
                .bottom(px(24.))
                .w(WIDTH)
                // The whole place, with the gaps, so it does not close under the pointer.
                .h(if over { reach } else { front })
                .on_hover(move |on, _, cx| {
                    hand.update(cx, |s, cx| {
                        s.over = *on;
                        cx.notify();
                    })
                })
                .children(cards),
        )
        .with_priority(TOP_PRIORITY)
    }
}
impl Shelf {
    fn inside(&self, one: &One, t: &Theme) -> gpui::Div {
        let (c, m) = (&t.colours, &t.metrics);
        let id = one.id;
        let picture = match one.toast.kind {
            Kind::Plain => None,
            Kind::Loading => Some(Icon::Loader.colour(c.muted_foreground).turning()),
            Kind::Tone(tone) => {
                let (_, colour, icon) = tone.look(t);
                Some(icon.colour(colour))
            }
        };
        div()
            .flex()
            .items_center()
            .gap(px(12.))
            .p(px(14.))
            .children(picture.map(|p| p.size(px(20.))))
            .child(
                div()
                    .flex_1()
                    .min_w_0()
                    .line_height(m.fs_control * 1.4)
                    .child(div().font_weight(FontWeight::SEMIBOLD).child(one.toast.title.clone()))
                    .children(one.toast.text.clone().map(|text| div().text_color(c.muted_foreground).child(text))),
            )
            .children(one.toast.action.clone().map(|(label, then)| {
                Button::new("action", label).size(ButtonSize::Small).variant(ButtonVariant::Outline).on_click(
                    move |_, window, cx| {
                        close_toast(id, window, cx);
                        then(window, cx)
                    },
                )
            }))
            .child(
                div().my(px(-6.)).mr(px(-6.)).child(
                    IconButton::new("dismiss", Icon::X, "Dismiss")
                        .size(ButtonSize::Small)
                        .on_click(move |_, window, cx| close_toast(id, window, cx)),
                ),
            )
    }
}
