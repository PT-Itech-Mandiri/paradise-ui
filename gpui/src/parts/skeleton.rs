use crate::Theme;
use gpui::prelude::*;
use gpui::{Animation, AnimationExt as _, App, Pixels, Window, div, px, relative};
use std::time::Duration;

/// Holds the place of what is loading, in its size. Its tone breathes; nothing runs across it. With less movement it stands
/// still.
#[derive(IntoElement, Default)]
pub struct Skeleton {
    wide: Option<Pixels>,
    share: Option<f32>,
    high: Option<Pixels>,
    round: bool,
}
impl Skeleton {
    pub fn new() -> Self {
        Self::default()
    }
    /// As wide as this. Without it, as wide as what it stands in.
    pub fn width(mut self, wide: Pixels) -> Self {
        self.wide = Some(wide);
        self
    }
    /// A part of the width of what it stands in: 0.6 for a short line of text.
    pub fn share(mut self, share: f32) -> Self {
        self.share = Some(share);
        self
    }
    pub fn height(mut self, high: Pixels) -> Self {
        self.high = Some(high);
        self
    }
    /// A circle, where a face will be.
    pub fn circle(mut self, size: Pixels) -> Self {
        (self.wide, self.high, self.round) = (Some(size), Some(size), true);
        self
    }
}
impl RenderOnce for Skeleton {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let one = div()
            .flex_none()
            .h(self.high.unwrap_or(px(16.)))
            .map(|d| match (self.wide, self.share) {
                (Some(wide), _) => d.w(wide),
                (None, Some(share)) => d.w(relative(share)),
                _ => d.w_full(),
            })
            .rounded(if self.round { px(999.) } else { t.shape.r_item })
            .bg(t.colours.foreground.opacity(0.11));
        if cx.reduce_motion() {
            return one.into_any_element();
        }
        // The pulse of the web: down to half and back in two seconds.
        one.with_animation("pulse", Animation::new(Duration::from_secs(2)).repeat(), |one, at| {
            one.opacity(0.75 + 0.25 * (at * std::f32::consts::TAU).cos())
        })
        .into_any_element()
    }
}
