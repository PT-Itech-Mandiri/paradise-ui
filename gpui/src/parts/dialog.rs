use crate::float::sheet;
use crate::{ButtonSize, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, Context, ElementId, Entity, EntityId, FocusHandle, Focusable, FontWeight, Global, Pixels, SharedString, Window, div, px, rgba};
use gpui_base::motion::PresencePhase;
use gpui_base::{ElementExt as _, Presence, transition};
use std::rc::Rc;

/// The dialogs that are open, the last one on top.
#[derive(Default)]
struct Stack(Vec<EntityId>);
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
        cx.default_global::<Stack>().0.push(id);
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
    cx.default_global::<Stack>().0.retain(|one| *one != id);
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
        let come = if open { t.boxed() } else { t.out() };
        let at = Presence::new((key.clone(), "come"), open).transition(come).sample(window, cx);
        // What is inside comes a beat after its box.
        let late = if open { t.boxed().delay(s.beat) } else { t.out() };
        let inner = Presence::new((key.clone(), "inside"), open).transition(late).sample(window, cx);
        let stack = cx.try_global::<Stack>().map(|s| s.0.clone()).unwrap_or_default();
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
        let view = window.viewport_size();
        let close = {
            let state = self.state.clone();
            move |window: &mut Window, cx: &mut App| state.update(cx, |d, cx| d.close(window, cx))
        };
        let cross = close.clone();
        let (body, footer) = (self.body, self.footer);
        let under = footer.is_empty();
        let inside = div()
            .flex()
            .flex_col()
            .min_h_0()
            .flex_1()
            .relative()
            .top(way(s.box_shift * 0.6, inner.progress))
            .opacity(inner.progress)
            .child(
                div()
                    .flex_none()
                    .p(px(24.))
                    .pr(px(56.))
                    .pb(px(12.))
                    .child(
                        div()
                            .font_family(t.fonts.heading.clone())
                            .font_weight(FontWeight(s.w_title))
                            .text_size(px(18.))
                            .line_height(px(24.))
                            .child(self.title.clone()),
                    )
                    .children(self.text.clone().map(|text| {
                        div().mt(px(6.)).line_height(m.fs_control * 1.625).text_color(c.muted_foreground).child(text)
                    })),
            )
            .when(!body.is_empty(), |d| {
                d.child(
                    div()
                        .id("body")
                        .flex()
                        .flex_col()
                        .min_h_0()
                        .gap(px(16.))
                        .overflow_y_scroll()
                        .px(px(24.))
                        .py(px(8.))
                        .children(body),
                )
            })
            .when(under, |d| d.pb(px(16.)))
            .when(!under, |d| {
                d.child(
                    div().flex().flex_none().justify_end().gap(px(8.)).p(px(24.)).pt(px(16.)).children(footer),
                )
            });
        let popup = sheet(&t)
            .rounded(s.r_box)
            .occlude()
            .flex()
            .flex_col()
            .w(width.min(view.width - px(32.)))
            .max_h(view.height - px(32.))
            .top(way(s.box_shift, at.progress))
            .opacity(at.progress)
            .child(inside)
            .when(!self.stays, |d| {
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
