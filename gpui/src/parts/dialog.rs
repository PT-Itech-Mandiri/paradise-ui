use crate::float::sheet;
use crate::skin::Skin as _;
use crate::{ButtonSize, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, Context, Edges, ElementId, Entity, EntityId, FocusHandle, Focusable, Global, Pixels, SharedString, Window, WindowId, div, px, rgba};
use gpui_base::motion::PresencePhase;
use gpui_base::{ElementExt as _, Presence, transition};
use std::rc::Rc;

/// The dialogs that are open, each with its window, the last one on top.
#[derive(Default)]
struct Stack(Vec<(EntityId, WindowId)>);
impl Global for Stack {}

/// Whether a [`Dialog`] is open. Keep it in your view: `cx.new(DialogState::new)`.
pub struct DialogState {
    open: bool,
    /// Just opened: the first control in it still has to get the keys.
    fresh: bool,
    focus: FocusHandle,
    back: Option<FocusHandle>,
}
impl DialogState {
    pub fn new(cx: &mut Context<Self>) -> Self {
        let id = cx.entity_id();
        cx.on_release(move |_, cx| leave(id, cx)).detach();
        Self { open: false, fresh: false, focus: cx.focus_handle(), back: None }
    }
    pub fn is_open(&self) -> bool {
        self.open
    }
    /// Opens it, with the keys in its first control, as on the web. To start somewhere else, focus that after this.
    pub fn open(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        if self.open {
            return;
        }
        (self.open, self.fresh) = (true, true);
        self.back = window.focused(cx);
        self.focus.focus(window, cx);
        let id = cx.entity_id();
        cx.default_global::<Stack>().0.push((id, window.window_handle().window_id()));
        cx.notify();
        window.refresh();
    }
    /// Closes it and gives the keys back to where they were.
    pub fn close(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        if !self.open {
            return;
        }
        self.open = false;
        leave(cx.entity_id(), cx);
        if let Some(back) = self.back.take() {
            back.focus(window, cx);
        }
        cx.notify();
        window.refresh();
    }
}
fn leave(id: EntityId, cx: &mut App) {
    cx.default_global::<Stack>().0.retain(|(one, _)| *one != id);
}
impl Focusable for DialogState {
    fn focus_handle(&self, _: &App) -> FocusHandle {
        self.focus.clone()
    }
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum DialogSize {
    Small,
    #[default]
    Usual,
    Large,
    Wide,
}
/// Where a [`crate::Drawer`] comes from.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum DrawerSide {
    #[default]
    Right,
    Left,
    Bottom,
}
type Confirm = Rc<dyn Fn(&mut Window, &mut App) -> bool>;

/// A question or a small form over the page. Nothing behind it can be reached until it is closed. Put it anywhere in your
/// view: while it is closed it draws nothing.
#[derive(IntoElement)]
pub struct Dialog {
    state: Entity<DialogState>,
    title: SharedString,
    text: Option<SharedString>,
    size: DialogSize,
    stays: bool,
    /// A picture beside the title, and whether it is one of danger.
    icon: Option<(Icon, bool)>,
    width: Option<Pixels>,
    side: Option<DrawerSide>,
    /// Nothing but its body, high up and at once: the box of [`crate::Command`].
    bare: bool,
    /// The whole window: the box of [`crate::Lightbox`].
    full: bool,
    body: Vec<AnyElement>,
    footer: Vec<AnyElement>,
    on_confirm: Option<Confirm>,
}
impl Dialog {
    pub fn new(state: &Entity<DialogState>, title: impl Into<SharedString>) -> Self {
        Self {
            state: state.clone(),
            title: title.into(),
            text: None,
            size: DialogSize::default(),
            stays: false,
            icon: None,
            width: None,
            side: None,
            bare: false,
            full: false,
            body: vec![],
            footer: vec![],
            on_confirm: None,
        }
    }
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    pub fn size(mut self, size: DialogSize) -> Self {
        self.size = size;
        self
    }
    /// It wants an answer: a press beside it does not close it, and there is no cross. Escape still does.
    pub fn stays(mut self) -> Self {
        self.stays = true;
        self
    }
    pub(super) fn icon(mut self, icon: Icon, danger: bool) -> Self {
        self.icon = Some((icon, danger));
        self
    }
    pub(super) fn width(mut self, width: Pixels) -> Self {
        self.width = Some(width);
        self
    }
    pub(super) fn side(mut self, side: DrawerSide) -> Self {
        self.side = Some(side);
        self
    }
    pub(super) fn bare(mut self) -> Self {
        self.bare = true;
        self
    }
    pub(super) fn full(mut self) -> Self {
        (self.bare, self.full) = (true, true);
        self
    }
    /// Buttons under it, the most important one last.
    pub fn footer(mut self, one: impl IntoElement) -> Self {
        self.footer.push(one.into_any_element());
        self
    }
    /// What Enter does from a field. Say `true` to close the dialog.
    pub fn on_confirm(mut self, then: impl Fn(&mut Window, &mut App) -> bool + 'static) -> Self {
        self.on_confirm = Some(Rc::new(then));
        self
    }
}
impl ParentElement for Dialog {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.body.extend(more);
    }
}
impl RenderOnce for Dialog {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let id = self.state.entity_id();
        let key = ElementId::from(("dialog", id));
        let (open, fresh, focus) = {
            let d = self.state.read(cx);
            (d.open, d.fresh, d.focus.clone())
        };
        let come = if self.bare {
            gpui_base::Transition::new(std::time::Duration::ZERO)
        } else if open {
            t.boxed()
        } else {
            t.out()
        };
        let at = Presence::new((key.clone(), "come"), open).transition(come.clone()).sample(window, cx);
        // What is inside comes a beat after its box.
        let late = if self.bare { come.clone() } else if open { t.boxed().delay(s.beat) } else { t.out() };
        let inner = Presence::new((key.clone(), "inside"), open).transition(late).sample(window, cx);
        // A dialog in another window is neither above nor below this one.
        let here = window.window_handle().window_id();
        let stack: Vec<EntityId> =
            cx.try_global::<Stack>().map(|s| s.0.iter().filter(|(_, w)| *w == here).map(|(one, _)| *one).collect()).unwrap_or_default();
        let index = stack.iter().position(|one| *one == id).unwrap_or(stack.len());
        let behind = open && index + 1 < stack.len();
        let dim = transition((key, "dim"), if behind { 1_f32 } else { 0. }, t.fast(), window, cx);
        if !at.should_render() {
            // Out of the way, or it would take a gap between what stands beside it until it opens.
            return div().absolute().into_any_element();
        }
        let leaving = at.phase == PresencePhase::Exiting;
        let way = |far: Pixels, progress: f32| if leaving { px(0.) } else { far * (1. - progress) };
        let shade = rgba(0x14121E80);
        let width = match self.size {
            DialogSize::Small => px(384.),
            DialogSize::Usual => px(512.),
            DialogSize::Large => px(672.),
            DialogSize::Wide => px(896.),
        };
        let width = self.width.unwrap_or(width);
        let view = window.viewport_size();
        let close = {
            let state = self.state.clone();
            move |window: &mut Window, cx: &mut App| state.update(cx, |d, cx| d.close(window, cx))
        };
        let cross = close.clone();
        let close_too = close.clone();
        let (body, footer) = (self.body, self.footer);
        let under = footer.is_empty();
        let (side, bare, full) = (self.side, self.bare, self.full);
        let words = div()
            .flex()
            .flex_col()
            .flex_1()
            .min_w_0()
            .child(super::base::heading(&t, self.title.clone()).text_size(px(18.)).line_height(px(24.)))
            .children(self.text.clone().map(|text| {
                div().mt(px(6.)).line_height(m.fs_control * 1.625).text_color(c.muted_foreground).child(text)
            }));
        let picture = self.icon.map(|(icon, danger)| {
            let (ground, ink) = if danger { (c.destructive_soft, c.destructive) } else { (c.info_soft, c.info) };
            div()
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .size(px(44.))
                .rounded(s.r_control)
                .bg(ground)
                .child(icon.size(px(24.)).colour(ink))
        });
        let inside = div()
            .flex()
            .flex_col()
            .min_h_0()
            .flex_1()
            .relative()
            .top(if bare || side.is_some() { px(0.) } else { way(s.box_shift * 0.6, inner.progress) })
            .opacity(inner.progress)
            .when(!bare, |d| {
                d.child(
                    div().flex().flex_none().gap(px(16.)).p(px(24.)).pr(px(if self.stays { 24. } else { 56. })).pb(px(12.))
                        .children(picture)
                        .child(words),
                )
            })
            .when(!body.is_empty(), |d| {
                d.child(
                    div()
                        .id("body")
                        .flex()
                        .flex_col()
                        .min_h_0()
                        .when(side.is_some(), |d| d.flex_1())
                        .when(!bare, |d| d.gap(px(16.)).px(px(24.)).py(px(8.)))
                        .overflow_y_scroll()
                        .children(body),
                )
            })
            .when(under && !bare, |d| d.pb(px(16.)))
            .when(!under, |d| {
                d.child(
                    div()
                        .flex()
                        .flex_none()
                        .justify_end()
                        .gap(px(8.))
                        .p(px(24.))
                        .pt(px(16.))
                        .when(side.is_some(), |d| d.border_t_1().border_color(c.border))
                        .children(footer.into_iter().map(|one| {
                            let one = div().flex().child(one);
                            if side.is_some() { one.flex_1().flex_col() } else { one }
                        })),
                )
            });
        // A drawer has a line only on the side it turns to the page, and what fills the window has none.
        let popup = if side.is_none() && !full {
            sheet(&t)
        } else {
            let line = |own| if side == Some(own) { s.bw_pop } else { px(0.) };
            let edges = Edges { top: line(DrawerSide::Bottom), right: line(DrawerSide::Left), bottom: px(0.), left: line(DrawerSide::Right) };
            let d = div().relative().lines(&edges, c.edge).bg(c.popover).shadow(s.sh_pop.clone());
            d.text_color(c.popover_foreground).text_size(t.metrics.fs_control)
        };
        let popup = popup
            .rounded(s.r_box)
            .occlude()
            .flex()
            .flex_col()
            .map(|d| match side {
                None => d
                    .w(width.min(view.width - px(32.)))
                    .max_h(if bare { px(480.).min(view.height * 0.7) } else { view.height - px(32.) })
                    .top(if bare { px(0.) } else { way(s.box_shift, at.progress) })
                    .opacity(at.progress),
                Some(DrawerSide::Right) => d.w(px(448.).min(view.width - px(40.))).h_full().rounded_r(px(0.)),
                Some(DrawerSide::Left) => d.w(px(320.).min(view.width - px(40.))).h_full().rounded_l(px(0.)),
                Some(DrawerSide::Bottom) => d.w(px(576.).min(view.width)).max_h(view.height * 0.88).rounded_b(px(0.)),
            })
            .when(full, |d| d.w(view.width).h(view.height).max_h(view.height).rounded(px(0.)))
            .when(side == Some(DrawerSide::Bottom), |d| {
                d.child(div().mx_auto().mt(px(10.)).h(px(6.)).w(px(44.)).flex_none().rounded_full().bg(c.input.opacity(0.5)))
            })
            .child(inside)
            .when(!self.stays && !bare, |d| {
                d.child(
                    div().absolute().top(px(14.)).right(px(14.)).child(
                        IconButton::new("close", Icon::X, "Close")
                            .size(ButtonSize::Small)
                            .on_click(move |_, window, cx| cross(window, cx)),
                    ),
                )
            })
            .when(dim > 0., |d| {
                d.child(div().absolute().inset(-s.bw_pop).rounded(s.r_box).occlude().bg(gpui::Hsla::from(shade).opacity(dim)))
            });
        // Its controls can be found only once they have been drawn.
        let popup = popup.when(fresh, |d| {
            let (state, focus) = (self.state.clone(), focus.clone());
            d.on_prepaint(move |_, window, _| {
                window.on_next_frame(move |window, cx| {
                    let first = state.update(cx, |d, _| std::mem::take(&mut d.fresh) && d.open);
                    if first && focus.is_focused(window) {
                        window.focus_next(cx);
                    }
                })
            })
        });
        let backdrop = div().size_full().when(index == 0 || leaving, |d| {
            // Only the first one makes the page dark. The next one makes the dialog behind it dark.
            d.bg(gpui::Hsla::from(shade).opacity(if index == 0 { at.progress } else { 0. }))
        });
        let (confirm, stays) = (self.on_confirm, self.stays);
        // The box stands in the middle by itself. What stands elsewhere gets a room as large as the window to stand in.
        let popup = if side.is_none() && !bare {
            popup.into_any_element()
        } else {
            let far = 1. - at.progress;
            let beside = close_too.clone();
            let room = div().w(view.width).h(view.height).flex().on_mouse_down(gpui::MouseButton::Left, move |_, window, cx| {
                if !stays {
                    beside(window, cx)
                }
            });
            let popup = popup.on_mouse_down(gpui::MouseButton::Left, |_, _, cx| cx.stop_propagation());
            match side {
                None if full => room.child(popup),
                None => room.flex_col().items_center().pt(px(144.).min(view.height * 0.16)).child(popup),
                Some(DrawerSide::Right) => room.justify_end().child(popup.left(px(448.) * far)),
                Some(DrawerSide::Left) => room.justify_start().child(popup.left(px(-320.) * far)),
                Some(DrawerSide::Bottom) => room.flex_col().justify_end().items_center().child(popup.top(px(320.) * far)),
            }
            .into_any_element()
        };
        gpui_base::Dialog::new(cx)
            .open(true)
            .focus_handle(focus)
            .stacked_layer(id.as_u64() as usize, index, !behind)
            .close_on_backdrop_press(!stays)
            .accessibility_label(self.title)
            .when_some(self.text, |d, text| d.accessibility_description(text))
            .on_ok(move |_, window, cx| confirm.as_ref().is_some_and(|then| then(window, cx)))
            .on_close(move |_, window, cx| close(window, cx))
            .backdrop(backdrop)
            .popup(popup)
            .into_any_element()
    }
}
