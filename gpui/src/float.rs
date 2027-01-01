use crate::skin::Skin as _;
use crate::theme::Theme;
use gpui::prelude::*;
use gpui::{
    Anchor, App, Bounds, Context, Div, ElementId, Entity, FocusHandle, KeyBinding, Pixels, Stateful, Window, div, px,
};
use gpui_base::actions::{Cancel, Confirm, SelectDown, SelectUp};
use gpui_base::motion::PresencePhase;
use gpui_base::{Popup, Presence};
use std::cell::Cell;
use std::rc::Rc;

/// Where something opens. Without room there it goes to the other side by itself.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Place {
    /// Under what opened it, from the same left edge.
    #[default]
    Below,
    /// Under it, ending at the same right edge.
    BelowEnd,
    Above,
    AboveEnd,
}
/// The keys of what is open. In a dialog they come before its own.
pub(crate) const KEYS: &str = "ParadiseOpen";
/// The keys of a list of lines on top of that.
pub(crate) const LINES: &str = "ParadiseLines";

pub(crate) fn init(cx: &mut App) {
    cx.bind_keys([
        KeyBinding::new("escape", Cancel, Some(KEYS)),
        KeyBinding::new("escape", Cancel, Some(LINES)),
        KeyBinding::new("up", SelectUp, Some(LINES)),
        KeyBinding::new("down", SelectDown, Some(LINES)),
        KeyBinding::new("enter", Confirm { secondary: false }, Some(LINES)),
        KeyBinding::new("space", Confirm { secondary: false }, Some(LINES)),
    ]);
}

/// Something that opens over the page: whether it is open, and where the keys go back to.
pub(crate) struct Open {
    pub open: bool,
    pub focus: FocusHandle,
    by_keys: bool,
    back: Option<FocusHandle>,
    trigger: Rc<Cell<Bounds<Pixels>>>,
    above: Rc<Cell<bool>>,
    /// The line the keys or the pointer are on, for a menu.
    pub at: Option<usize>,
}
impl Open {
    pub fn of(id: &ElementId, window: &mut Window, cx: &mut App) -> Entity<Self> {
        window.use_keyed_state((id.clone(), "open"), cx, |window, cx| {
            let focus = cx.focus_handle();
            // Whoever goes away with Tab or presses elsewhere has the focus there already, so nothing pulls it back.
            cx.on_focus_out(&focus, window, |this: &mut Self, _, _, cx| this.shut(cx)).detach();
            Self {
                open: false,
                focus,
                by_keys: false,
                back: None,
                trigger: Rc::default(),
                above: Rc::default(),
                at: None,
            }
        })
    }
    pub fn show(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.open = true;
        self.by_keys = window.last_input_was_keyboard();
        self.back = window.focused(cx);
        self.at = None;
        self.focus.focus(window, cx);
        cx.notify();
    }
    /// Closes and gives the keys back to what opened it.
    pub fn hide(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.shut(cx);
        if let Some(back) = self.back.take() {
            back.focus(window, cx);
        }
    }
    fn shut(&mut self, cx: &mut Context<Self>) {
        self.open = false;
        cx.notify();
    }
    pub fn toggle(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        if self.open { self.hide(window, cx) } else { self.show(window, cx) }
    }
    pub fn trigger(&self) -> Bounds<Pixels> {
        self.trigger.get()
    }
    pub fn by_keys(&self) -> bool {
        self.by_keys
    }
}
/// What opens with the look of the web version: line, ground, corners and shadow.
pub(crate) fn sheet(t: &Theme) -> Div {
    let (c, s) = (&t.colours, &t.shape);
    div()
        .relative()
        .plate(&gpui::Edges::all(s.bw_pop), c.edge, s.r_pop, c.popover)
        .shadow(s.sh_pop.clone())
        .text_color(c.popover_foreground)
        .text_size(t.metrics.fs_control)
}
/// Puts `content` beside `trigger` while it is open and as long as it goes away. The keys go to `content` itself,
/// so what it does with them stands on it.
pub(crate) fn float(
    id: ElementId,
    state: &Entity<Open>,
    trigger: impl IntoElement,
    place: Place,
    offset: Pixels,
    t: &Theme,
    window: &mut Window,
    cx: &mut App,
    content: impl FnOnce(&mut Window, &mut App) -> Stateful<Div>,
) -> Popup {
    let (open, by_keys, bounds, above) = {
        let s = state.read(cx);
        (s.open, s.by_keys, s.trigger.clone(), s.above.clone())
    };
    // From the keyboard it is there at once: who types does not wait.
    let come = if by_keys { gpui_base::Transition::new(std::time::Duration::ZERO) } else { t.pop() };
    let at = Presence::new((id.clone(), "come"), open).transition(if open { come } else { t.out() }).sample(window, cx);
    let anchor = match place {
        Place::Below => Anchor::TopLeft,
        Place::BelowEnd => Anchor::TopRight,
        Place::Above => Anchor::BottomLeft,
        Place::AboveEnd => Anchor::BottomRight,
    };
    let popup = Popup::new(id, trigger).anchor(anchor).offset(offset);
    if !at.should_render() {
        return popup;
    }
    let up = above.get();
    let popup = popup.on_position(move |to, trigger| {
        bounds.set(trigger);
        above.set(to.bounds.bottom() <= trigger.top() + px(1.));
    });
    let way = if at.phase == PresencePhase::Exiting { px(0.) } else { t.shape.pop_shift * (1. - at.progress) };
    let inside = content(window, cx);
    let (state, focus) = (state.clone(), state.read(cx).focus.clone());
    let leave = state.clone();
    popup.content(
        div()
            .id("open")
            .key_context(KEYS)
            .on_action(move |_: &Cancel, window, cx| leave.update(cx, |s, cx| s.hide(window, cx)))
            .on_mouse_down_out(move |e, window, cx| {
                let (open, trigger) = (state.read(cx).open, state.read(cx).trigger());
                // A press on what opened it closes it by itself.
                if open && !trigger.contains(&e.position) {
                    state.update(cx, |s, cx| s.hide(window, cx))
                }
            })
            .relative()
            .top(if up { way } else { -way })
            .opacity(at.progress.clamp(0., 1.))
            .child(inside.track_focus(&focus)),
    )
}
