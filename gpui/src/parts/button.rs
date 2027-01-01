use crate::colour::{CLEAR, between, blend_shadows, faded, mix, shadow};
use crate::feel::Feel;
use crate::skin::{Skin as _, focus_of, ring};
use crate::theme::visible;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ClickEvent, Corners, Edges, ElementId, FocusHandle, FontWeight, Hsla, SharedString, Window, div, px, relative};
use std::rc::Rc;

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum ButtonVariant {
    /// The one thing to do here.
    #[default]
    Primary,
    Secondary,
    Outline,
    Ghost,
    Destructive,
    Link,
}
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum ButtonSize {
    Small,
    #[default]
    Usual,
    Large,
}
type Click = Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// A button that goes down under the hand. The id has to stay the same from one drawing to the next.
#[derive(IntoElement)]
pub struct Button {
    id: ElementId,
    label: SharedString,
    only_icon: bool,
    start: Option<Icon>,
    end: Option<Icon>,
    variant: ButtonVariant,
    size: ButtonSize,
    loading: bool,
    disabled: bool,
    full: bool,
    open: bool,
    /// The number of a page, and whether it is the one that is shown.
    number: Option<bool>,
    focus: Option<FocusHandle>,
    /// In a [`crate::ButtonGroup`]: which corners meet a neighbour, and so are square and stand flat.
    joined: Option<Corners<bool>>,
    on_click: Option<Click>,
}
impl Button {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            only_icon: false,
            start: None,
            end: None,
            variant: ButtonVariant::default(),
            size: ButtonSize::default(),
            loading: false,
            disabled: false,
            full: false,
            open: false,
            number: None,
            focus: None,
            joined: None,
            on_click: None,
        }
    }
    pub fn variant(mut self, variant: ButtonVariant) -> Self {
        self.variant = variant;
        self
    }
    pub fn size(mut self, size: ButtonSize) -> Self {
        self.size = size;
        self
    }
    /// An icon before the words.
    pub fn icon(mut self, icon: Icon) -> Self {
        self.start = Some(icon);
        self
    }
    /// An icon after the words.
    pub fn icon_end(mut self, icon: Icon) -> Self {
        self.end = Some(icon);
        self
    }
    /// Busy: keeps its width and the focus, and cannot be pressed.
    pub fn loading(mut self, loading: bool) -> Self {
        self.loading = loading;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    /// As wide as what it stands in.
    pub fn full(mut self) -> Self {
        self.full = true;
        self
    }
    /// Close to its letters and never narrower than high. The current one has no ground: the mark of the pages lies under it.
    pub(super) fn number(mut self, current: bool) -> Self {
        self.number = Some(current);
        self
    }
    /// The focus of a button whose neighbours send the keys to it.
    pub(super) fn focus(mut self, focus: &FocusHandle) -> Self {
        self.focus = Some(focus.clone());
        self
    }
    pub(super) fn joined(mut self, corners: Corners<bool>) -> Self {
        self.joined = Some(corners);
        self
    }
    pub fn on_click(mut self, then: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_click = Some(Rc::new(then));
        self
    }
}

/// What can open a menu or a popover: a [`Button`] or an [`IconButton`].
pub trait Opens: IntoElement {
    /// Keeps the ground it has under the pointer while something of it is open.
    fn open(self, open: bool) -> Self;
    fn then(self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self;
}
impl Opens for Button {
    fn open(mut self, open: bool) -> Self {
        self.open = open;
        self
    }
    fn then(self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_click(move |_, window, cx| then(window, cx))
    }
}
impl Opens for IconButton {
    fn open(self, open: bool) -> Self {
        Self(self.0.open(open))
    }
    fn then(self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        Self(self.0.then(then))
    }
}

/// A button that is only a picture. The label is read aloud.
#[derive(IntoElement)]
pub struct IconButton(Button);
impl IconButton {
    pub(super) fn into_button(self) -> Button {
        self.0
    }
    pub fn new(id: impl Into<ElementId>, icon: Icon, label: impl Into<SharedString>) -> Self {
        let mut button = Button::new(id, label).icon(icon).variant(ButtonVariant::Ghost);
        button.only_icon = true;
        Self(button)
    }
    pub fn variant(self, variant: ButtonVariant) -> Self {
        Self(self.0.variant(variant))
    }
    pub fn size(self, size: ButtonSize) -> Self {
        Self(self.0.size(size))
    }
    pub fn loading(self, loading: bool) -> Self {
        Self(self.0.loading(loading))
    }
    pub fn disabled(self, disabled: bool) -> Self {
        Self(self.0.disabled(disabled))
    }
    pub(super) fn focus(self, focus: &FocusHandle) -> Self {
        Self(self.0.focus(focus))
    }
    pub fn on_click(self, then: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        Self(self.0.on_click(then))
    }
}
impl RenderOnce for IconButton {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        self.0
    }
}

/// Ground, ground under the pointer, words, line, and whether it stands off the page.
fn colours(variant: ButtonVariant, t: &Theme) -> (Hsla, Hsla, Hsla, Hsla, bool) {
    let c = &t.colours;
    let line = t.shape.fill_line;
    match variant {
        ButtonVariant::Primary => (c.primary, c.primary_hover, c.primary_foreground, line, true),
        ButtonVariant::Secondary => (c.secondary, c.secondary_hover, c.secondary_foreground, line, true),
        ButtonVariant::Outline => (t.shape.raise, c.accent, c.card_foreground, c.edge, true),
        ButtonVariant::Ghost => (c.accent.opacity(0.), c.accent, c.foreground, CLEAR, false),
        ButtonVariant::Destructive => (c.destructive_soft, c.destructive_soft_hover, c.destructive, line, true),
        ButtonVariant::Link => (CLEAR, CLEAR, c.link, CLEAR, false),
    }
}

impl RenderOnce for Button {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (m, s) = (&t.metrics, &t.shape);
        let live = !self.disabled && !self.loading;
        let feel = Feel::of(&self.id, live, &t, window, cx);
        let (focus, ringed) = match self.focus {
            Some(focus) => (focus.clone(), focus.is_focused(window) && window.last_input_was_keyboard()),
            None => focus_of(&self.id, window, cx),
        };

        let link = self.variant == ButtonVariant::Link;
        let (height, room, gap, letters, icon) = match self.size {
            ButtonSize::Small => (m.h_sm, m.pad_control * 0.75, px(6.), m.fs_small, px(16.)),
            ButtonSize::Usual => (m.h_md, m.pad_control, px(8.), m.fs_control, px(18.)),
            ButtonSize::Large => (m.h_lg, m.pad_control * 1.4, px(10.), px(16.), px(20.)),
        };
        let room = if self.number.is_some() { px(6.) } else { room };
        let (ground, over, ink, line, raised) = match self.number {
            Some(true) => (CLEAR, CLEAR, t.colours.secondary_foreground, CLEAR, false),
            _ => colours(self.variant, &t),
        };
        let (width, line) = visible(s.bw_control, line);
        let raised = raised && self.joined.is_none();
        let corner = |square: bool| if square { px(0.) } else { s.r_control };
        let corners = self.joined.map(|j| Corners {
            top_left: corner(j.top_left),
            top_right: corner(j.top_right),
            bottom_right: corner(j.bottom_right),
            bottom_left: corner(j.bottom_left),
        });
        // GPUI draws a shadow under the ground too. So the ground of a faded button is the finished colour and lets nothing
        // through, and only the shadow is half there.
        let off = |colour| if self.disabled { faded(colour, 0.5, t.colours.card) } else { feel.tone(colour, &t) };
        let cap = if self.open { over } else { mix(ground, over, feel.hover) };
        let (ink, line, face) = (off(ink), off(line), off(cap));
        let mut shadows = vec![];
        if raised {
            let wall = f32::from(s.wall - s.press_drop * feel.press).max(0.);
            if wall > 0. {
                shadows.push(shadow(0., wall, 0., 0., mix(cap, gpui::black(), 0.28), false));
            }
            let rest = blend_shadows(&s.sh_control, &s.sh_lift, feel.hover);
            shadows.extend(blend_shadows(&rest, &s.sh_press, feel.press));
            if self.disabled {
                shadows.iter_mut().for_each(|one| one.color = one.color.opacity(0.5));
            }
        }
        let rise = if raised { s.lift_shift * feel.hover } else { px(0.) };
        let shift = between(rise, s.press_shift, feel.press);
        let drop = between(rise, s.press_drop, feel.press);
        // The line of light along the top of a cap goes out while it is down.
        let rim = (raised && s.rim > px(0.)).then(|| {
            let light = off(mix(cap, gpui::white(), 0.1)).opacity(1. - feel.press);
            div()
                .absolute()
                .inset(s.bw_control - width)
                .rounded(s.r_control - s.bw_control)
                .shadow(vec![shadow(0., f32::from(s.rim), 0., 0., light, true)])
        });
        let sink = feel.sink(&t);

        let face = div()
            .absolute()
            .top(sink.height)
            .bottom(sink.height)
            .left(sink.width)
            .right(sink.width)
            .map(|d| match &corners {
                // Beside a neighbour the ground and the line are one, with square corners there.
                Some(corners) => d.corners(corners).line(width, line).bg(face),
                None => d.plate(&Edges::all(width), line, s.r_control, face),
            })
            .children(rim)
            .shadow(shadows);
        let sized = |i: Icon| i.size(icon).colour(ink);
        let body = div()
            .relative()
            .top(drop)
            .left(shift)
            .size_full()
            .flex()
            .items_center()
            .justify_center()
            .when(!link, |d| d.child(face))
            .child(
                div()
                    .relative()
                    .flex()
                    .items_center()
                    .justify_center()
                    .gap(gap)
                    .when(!link && !self.only_icon, |d| d.px(room + s.bw_control))
                    .when(self.loading, |d| d.opacity(0.))
                    .children(self.start.map(sized))
                    .when(!self.only_icon, |d| {
                        d.child(
                            div()
                                .whitespace_nowrap()
                                // The line of the letters themselves cannot be moved down, and it would cut through g and y.
                                .when(link, |d| {
                                    let thick = px(if feel.hover > 0.5 { 2. } else { 1. });
                                    d.relative().child(
                                        div().absolute().left_0().right_0().top(relative(0.5)).mt(letters * 0.7).h(thick).bg(ink),
                                    )
                                })
                                .child(self.label.clone()),
                        )
                    })
                    .children(self.end.map(sized)),
            )
            .when(self.loading, |d| {
                d.child(
                    div()
                        .absolute()
                        .inset_0()
                        .flex()
                        .items_center()
                        .justify_center()
                        .child(Icon::Loader.size(icon).colour(ink).turning()),
                )
            })
            .when(ringed, |d| d.child(ring(&t, s.r_control, px(2.))));

        let button = gpui_base::Button::new(self.id.clone())
            .track_focus(&focus)
            .accessibility_label(if self.number.is_some() {
                let now = if self.number == Some(true) { ", current page" } else { "" };
                format!("Page {}{now}", self.label).into()
            } else {
                self.label
            })
            .disabled(!live)
            .relative()
            .flex_none()
            .when(!link, |b| b.h(height))
            .when(self.only_icon, |b| b.w(height))
            .when(self.number.is_some(), |b| b.min_w(height))
            .when(self.full, |b| b.w_full())
            .font_weight(FontWeight(s.w_label))
            .text_size(letters)
            .text_color(ink)
            .map(|b| if live { b.cursor_pointer() } else { b.cursor_not_allowed() })
            .when(self.open, |b| b.aria_expanded(true))
            .when_some(self.on_click, |b, then| b.on_click(move |e, window, cx| then(e, window, cx)))
            .child(body);
        feel.wire(button)
    }
}
