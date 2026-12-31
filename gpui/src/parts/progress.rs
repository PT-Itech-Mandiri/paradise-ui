use crate::skin::Skin as _;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{Animation, AnimationExt as _, App, ElementId, FontWeight, Pixels, Role, SharedString, Window, div, px, relative};
use gpui_base::transition;
use std::time::Duration;

/// How far something is, or only that it goes on.
#[derive(IntoElement)]
pub struct Progress {
    id: ElementId,
    label: SharedString,
    value: Option<f32>,
    words: Option<SharedString>,
    silent: bool,
}
impl Progress {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), value: None, words: None, silent: false }
    }
    /// From 0 to 1. Without it nobody knows how long it takes, and the bar goes to and fro.
    pub fn value(mut self, value: f32) -> Self {
        self.value = Some(value.clamp(0., 1.));
        self
    }
    /// Other words than the percentage at the end, such as "3 of 8".
    pub fn words(mut self, words: impl Into<SharedString>) -> Self {
        self.words = Some(words.into());
        self
    }
    /// Only the bar. The label is still read aloud.
    pub fn hide_label(mut self) -> Self {
        self.silent = true;
        self
    }
}
impl RenderOnce for Progress {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let still = cx.reduce_motion();
        let bar = div().absolute().top_0().bottom_0().rounded(s.r_bar).bg(c.primary);
        let bar = match self.value {
            Some(value) => {
                let far = transition((self.id.clone(), "far"), value, t.boxed(), window, cx);
                bar.left_0().w(relative(far)).into_any_element()
            }
            None if still => bar.left_0().w_full().opacity(0.6).into_any_element(),
            None => bar
                .with_animation("to-and-fro", Animation::new(Duration::from_millis(1400)).repeat(), |bar, at| {
                    let at = at * at * (3. - 2. * at);
                    // It comes in on the left and goes out on the right. Only what is in the track is drawn, so both its
                    // ends stay round: a clip cuts in straight lines.
                    let from = -0.34 + 1.34 * at;
                    let (left, right) = (from.max(0.), (from + 0.34).min(1.));
                    bar.left(relative(left)).w(relative(right - left))
                })
                .into_any_element(),
        };
        let end = self.words.or(self.value.map(|v| format!("{:.0}%", v * 100.).into()));
        gpui_base::Progress::new(self.id)
            .map(|p| match self.value {
                Some(value) => p.value(value * 100.),
                None => p.indeterminate(true),
            })
            .accessibility_label(self.label.clone())
            .flex()
            .flex_col()
            .gap(px(6.))
            .w_full()
            .text_size(m.fs_small)
            .line_height(m.fs_small * 1.5)
            .when(!self.silent, |d| {
                d.child(
                    div()
                        .flex()
                        .justify_between()
                        .gap(px(12.))
                        .child(div().min_w_0().font_weight(FontWeight::MEDIUM).child(self.label))
                        .children(end.map(|end| div().flex_none().text_color(c.muted_foreground).child(end))),
                )
            })
            .child(
                div()
                    .relative()
                    .h(px(8.))
                    .w_full()
                    .overflow_hidden()
                    .rounded(s.r_bar)
                    .line(px(0.), c.border)
                    .bg(c.foreground.opacity(0.13))
                    .child(bar)
                    // The shade of a sunken track lies on the bar too, as the bar is at the bottom of it.
                    .child(div().absolute().inset_0().rounded(s.r_bar).shadow(s.sh_well.clone())),
            )
    }
}

/// It goes on, for something small. With less movement it turns slowly instead of standing still.
#[derive(IntoElement)]
pub struct Spinner {
    id: ElementId,
    label: SharedString,
    size: Pixels,
}
impl Spinner {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), label: "Loading".into(), size: px(18.) }
    }
    /// What is read aloud. "Loading" without it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
    pub fn size(mut self, size: Pixels) -> Self {
        self.size = size;
        self
    }
}
impl RenderOnce for Spinner {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        div()
            .id(self.id)
            .role(Role::Status)
            .aria_label(self.label)
            .flex_none()
            .child(Icon::Loader.size(self.size).turning())
    }
}
