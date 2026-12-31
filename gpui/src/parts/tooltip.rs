use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, Bounds, ElementId, FontWeight, Global, Pixels, Role, SharedString, Task, Window, deferred, div, px};
use gpui_base::{ElementExt as _, Placement, Presence, TOP_PRIORITY, TooltipPositioner, Transition};
use std::time::Duration;

/// How long the pointer rests on something before it says what it is.
const DELAY: Duration = Duration::from_millis(350);
/// After one of them the next ones come at once.
const SOON: Duration = Duration::from_millis(400);

#[derive(Default)]
struct Last(Option<std::time::Instant>);
impl Global for Last {}

/// On which side it opens. Without room there it goes to the other one.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Side {
    #[default]
    Top,
    Bottom,
    Left,
    Right,
}
/// A few words about a control, for the pointer and for the keys. Nobody has to see them to get on: they are only help.
#[derive(IntoElement)]
pub struct Tooltip {
    id: ElementId,
    words: SharedString,
    keys: Option<SharedString>,
    side: Side,
    child: AnyElement,
}
impl Tooltip {
    pub fn new(id: impl Into<ElementId>, words: impl Into<SharedString>, child: impl IntoElement) -> Self {
        Self { id: id.into(), words: words.into(), keys: None, side: Side::Top, child: child.into_any_element() }
    }
    /// The keys that do the same.
    pub fn keys(mut self, keys: impl Into<SharedString>) -> Self {
        self.keys = Some(keys.into());
        self
    }
    pub fn side(mut self, side: Side) -> Self {
        self.side = side;
        self
    }
}
#[derive(Default)]
struct Rest {
    shown: bool,
    waits: Option<Task<()>>,
    place: Bounds<Pixels>,
}
impl RenderOnce for Tooltip {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let state = window.use_keyed_state((self.id.clone(), "rest"), cx, |_, _| Rest::default());
        let focus = window
            .use_keyed_state((self.id.clone(), "inside"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let keyed = focus.contains_focused(window, cx) && window.last_input_was_keyboard();
        let (shown, place) = {
            let s = state.read(cx);
            (s.shown || keyed, s.place)
        };
        let come = if keyed { Transition::new(Duration::ZERO) } else { t.fast() };
        let at = Presence::new((self.id.clone(), "come"), shown)
            .transition(if shown { come } else { t.out() })
            .sample(window, cx);
        let (over, down, measure) = (state.clone(), state.clone(), state);
        div()
            .id(self.id)
            .flex_none()
            .track_focus(&focus)
            .on_prepaint(move |b, _, cx| measure.update(cx, |s, _| s.place = b))
            .on_hover(move |on, _, cx| {
                let now = cx.background_executor().now();
                over.update(cx, |s, cx| {
                    s.waits = None;
                    if !*on {
                        if s.shown {
                            s.shown = false;
                            cx.default_global::<Last>().0 = Some(now);
                            cx.notify();
                        }
                        return;
                    }
                    let last = cx.try_global::<Last>().and_then(|l| l.0);
                    if last.is_some_and(|l| now.saturating_duration_since(l) < SOON) {
                        s.shown = true;
                        return cx.notify();
                    }
                    s.waits = Some(cx.spawn(async move |this, cx| {
                        cx.background_executor().timer(DELAY).await;
                        let _ = this.update(cx, |s, cx| {
                            s.shown = true;
                            cx.notify();
                        });
                    }));
                })
            })
            // Who presses knows what it is.
            .capture_any_mouse_down(move |_, _, cx| {
                down.update(cx, |s, cx| {
                    s.waits = None;
                    if s.shown {
                        s.shown = false;
                        cx.notify();
                    }
                })
            })
            .child(self.child)
            .when(at.should_render() && place.size.width > px(0.), |d| {
                let side = match self.side {
                    Side::Top => Placement::Top,
                    Side::Bottom => Placement::Bottom,
                    Side::Left => Placement::Left,
                    Side::Right => Placement::Right,
                };
                let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
                let words = div()
                    .id("words")
                    .role(Role::Tooltip)
                    .flex()
                    .items_center()
                    .gap(px(8.))
                    .max_w(px(256.))
                    .px(px(10.))
                    .py(px(6.))
                    .rounded(s.r_control.min(px(9.)))
                    .bg(c.foreground)
                    .text_color(c.background)
                    .text_size(m.fs_small)
                    .line_height(m.fs_small * 1.375)
                    .font_weight(FontWeight::MEDIUM)
                    .opacity(at.progress)
                    .child(self.words)
                    .children(self.keys.map(|keys| div().flex_none().opacity(0.7).child(keys)));
                d.child(
                    deferred(TooltipPositioner::new(place).placement(side).offset(px(8.)).child(words))
                        .with_priority(TOP_PRIORITY),
                )
            })
    }
}
