use crate::skin::Skin as _;
use crate::theme::visible;
use crate::{ButtonSize, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Hsla, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// What kind of news it is.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Tone {
    #[default]
    Info,
    Success,
    Warning,
    Error,
}
impl Tone {
    /// Ground, colour and picture.
    pub(super) fn look(self, t: &Theme) -> (Hsla, Hsla, Icon) {
        let c = &t.colours;
        match self {
            Self::Info => (c.info_soft, c.info, Icon::Info),
            Self::Success => (c.success_soft, c.success, Icon::CircleCheck),
            Self::Warning => (c.warning_soft, c.warning, Icon::Alert),
            Self::Error => (c.destructive_soft, c.destructive, Icon::CircleX),
        }
    }
}
type Then = Rc<dyn Fn(&mut Window, &mut App)>;

/// News about the page itself, which stays until it is no longer so.
#[derive(IntoElement)]
pub struct Alert {
    id: ElementId,
    tone: Tone,
    title: SharedString,
    text: Option<SharedString>,
    action: Option<AnyElement>,
    banner: bool,
    on_close: Option<Then>,
}
impl Alert {
    pub fn new(id: impl Into<ElementId>, title: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            tone: Tone::default(),
            title: title.into(),
            text: None,
            action: None,
            banner: false,
            on_close: None,
        }
    }
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    /// A button for what to do about it.
    pub fn action(mut self, one: impl IntoElement) -> Self {
        self.action = Some(one.into_any_element());
        self
    }
    /// From edge to edge above the page.
    pub fn banner(mut self) -> Self {
        self.banner = true;
        self
    }
    /// With a cross to put it away.
    pub fn on_close(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_close = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Alert {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let (ground, tone, icon) = self.tone.look(&t);
        let (width, line) = visible(s.bw_control, s.fill_line);
        let (fs, high) = (m.fs_control, m.fs_control * 1.5);
        let words = |d: gpui::Div| {
            d.child(div().font_weight(FontWeight::SEMIBOLD).child(self.title.clone()))
                .children(self.text.map(|text| div().text_color(c.foreground.opacity(0.85)).child(text)))
        };
        div()
            .id(self.id)
            .role(if self.tone == Tone::Error { Role::Alert } else { Role::Status })
            .aria_label(self.title.clone())
            .w_full()
            .flex()
            .gap(px(12.))
            .bg(ground)
            .text_color(c.foreground)
            .text_size(fs)
            .line_height(high)
            .map(|d| {
                if self.banner {
                    d.items_center().px(m.pad_box).py(px(8.)).border_b(width).border_color(line)
                } else {
                    d.items_start().px(px(16.)).py(px(12.)).rounded(s.r_box.min(px(14.))).line(width, line)
                }
            })
            .child(div().flex_none().flex().items_center().h(high).child(icon.size(fs * 1.4).colour(tone)))
            .child(words(if self.banner {
                div().flex_1().min_w_0().flex().flex_wrap().gap_x(px(8.))
            } else {
                div().flex_1().min_w_0()
            }))
            .children(self.action)
            .children(self.on_close.map(|then| {
                div().my(px(-4.)).mr(px(-6.)).child(
                    IconButton::new("dismiss", Icon::X, "Dismiss")
                        .size(ButtonSize::Small)
                        .on_click(move |_, window, cx| then(window, cx)),
                )
            }))
    }
}
