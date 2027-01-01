use super::base::figures;
use crate::skin::inside;
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px, relative};
use gpui_base::transition;

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum MeterTone {
    #[default]
    Usual,
    Success,
    Warning,
    Destructive,
}
/// How full something is: a rack, a tank.
#[derive(IntoElement)]
pub struct Meter {
    id: ElementId,
    label: SharedString,
    value: f32,
    min: f32,
    max: f32,
    tone: MeterTone,
    words: Option<SharedString>,
}
impl Meter {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, value: f32) -> Self {
        Self { id: id.into(), label: label.into(), value, min: 0., max: 100., tone: MeterTone::default(), words: None }
    }
    pub fn ends(mut self, min: f32, max: f32) -> Self {
        (self.min, self.max) = (min, max);
        self
    }
    pub fn tone(mut self, tone: MeterTone) -> Self {
        self.tone = tone;
        self
    }
    /// What stands at the end instead of the per cent, such as "18 of 24 places".
    pub fn words(mut self, words: impl Into<SharedString>) -> Self {
        self.words = Some(words.into());
        self
    }
}
impl RenderOnce for Meter {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let share = if self.max > self.min { ((self.value - self.min) / (self.max - self.min)).clamp(0., 1.) } else { 0. };
        let at = transition((self.id.clone(), "share"), share, t.boxed(), window, cx);
        let fill = match self.tone {
            MeterTone::Usual => c.primary,
            MeterTone::Success => c.success,
            MeterTone::Warning => c.warning,
            MeterTone::Destructive => c.destructive,
        };
        let words = self.words.unwrap_or_else(|| format!("{}%", (share * 100.).round()).into());
        let track = div()
            .relative()
            .w_full()
            .h(px(8.))
            .rounded(s.r_bar)
            .bg(c.foreground.opacity(0.13))
            .shadow(inside(&s.sh_well, px(0.)))
            .child(div().h_full().w(relative(at.clamp(0., 1.))).rounded(s.r_bar).bg(fill));
        div()
            .id(self.id)
            .role(Role::Meter)
            .aria_label(SharedString::from(format!("{}: {words}", self.label)))
            .flex()
            .flex_col()
            .gap(px(6.))
            .w_full()
            .text_size(m.fs_small)
            .line_height(m.fs_small * 1.5)
            .child(
                div()
                    .flex()
                    .justify_between()
                    .gap(px(12.))
                    .child(div().min_w_0().truncate().font_weight(FontWeight::MEDIUM).child(self.label))
                    .child(figures(div().flex_none().text_color(c.muted_foreground)).child(words)),
            )
            .child(track)
    }
}
