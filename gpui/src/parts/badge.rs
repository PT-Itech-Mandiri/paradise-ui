use crate::skin::Skin as _;
use crate::theme::visible;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, FontWeight, SharedString, Window, div, px};

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum BadgeVariant {
    Primary,
    #[default]
    Neutral,
    Outline,
    Success,
    Warning,
    Info,
    Destructive,
}
/// A short state. `dot` puts the colour in a point, so the word is not alone in telling.
#[derive(IntoElement)]
pub struct Badge {
    label: SharedString,
    variant: BadgeVariant,
    icon: Option<Icon>,
    dot: bool,
}
impl Badge {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self { label: label.into(), variant: BadgeVariant::default(), icon: None, dot: false }
    }
    pub fn variant(mut self, variant: BadgeVariant) -> Self {
        self.variant = variant;
        self
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    pub fn dot(mut self) -> Self {
        self.dot = true;
        self
    }
}
impl RenderOnce for Badge {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, s) = (&t.colours, &t.shape);
        let (ground, ink) = match self.variant {
            BadgeVariant::Primary => (c.primary, c.primary_foreground),
            BadgeVariant::Neutral => (c.muted, c.foreground),
            BadgeVariant::Outline => (c.card.opacity(0.), c.foreground),
            BadgeVariant::Success => (c.success_soft, c.success),
            BadgeVariant::Warning => (c.warning_soft, c.warning),
            BadgeVariant::Info => (c.info_soft, c.info),
            BadgeVariant::Destructive => (c.destructive_soft, c.destructive),
        };
        let edge = if self.variant == BadgeVariant::Outline { c.edge } else { s.fill_line };
        let (width, edge) = visible(px(1.), edge);
        let em = t.metrics.fs_small;
        div()
            .flex()
            .flex_none()
            .items_center()
            .gap(px(4.))
            .h(em * 1.75)
            .px(em * 0.65 + (px(1.) - width))
            .rounded(s.r_tag)
            .line(width, edge)
            .bg(ground)
            .text_color(ink)
            .text_size(em)
            .line_height(em)
            .font_weight(FontWeight::SEMIBOLD)
            .whitespace_nowrap()
            .when(self.dot, |d| d.child(div().size(em * 0.5).rounded_full().bg(ink)))
            .children(self.icon.map(|i| i.size(em * 1.15).colour(ink)))
            .child(self.label)
    }
}
