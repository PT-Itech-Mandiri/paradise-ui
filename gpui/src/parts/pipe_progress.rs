use super::base::figures;
use crate::colour::{hex, shadow};
use crate::motion::{cycle, spring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Hsla, Role, SharedString, Window, div, px, relative};
use std::time::Duration;

/// The paint of what runs through the pipe.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum LiquidTone {
    #[default]
    Teal,
    Red,
    Yellow,
    Navy,
}
impl LiquidTone {
    /// The paint, its shade and the words on it.
    fn paint(self) -> (Hsla, Hsla, Hsla) {
        let white = hex(0xFFFFFF);
        match self {
            Self::Teal => (hex(0x1F7672), hex(0x18515A), white),
            Self::Red => (hex(0xDC1920), hex(0x9C1634), white),
            Self::Yellow => (hex(0xF5C400), hex(0xBD8D14), hex(0x15181E)),
            Self::Navy => (hex(0x2A4F84), hex(0x1B325C), white),
        }
    }
}
/// A steel pipe with bolted flanges and a sight glass that fills as the work goes on. Without a value it flows.
#[derive(IntoElement)]
pub struct PipeProgress {
    id: ElementId,
    label: SharedString,
    value: Option<f32>,
    words: Option<SharedString>,
    tone: LiquidTone,
    silent: bool,
}
impl PipeProgress {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), value: None, words: None, tone: LiquidTone::Teal, silent: false }
    }
    /// From 0 to 1.
    pub fn value(mut self, value: f32) -> Self {
        self.value = Some(value.clamp(0., 1.));
        self
    }
    /// Other words than the percentage on the plate, such as "3 of 8 t".
    pub fn words(mut self, words: impl Into<SharedString>) -> Self {
        self.words = Some(words.into());
        self
    }
    pub fn tone(mut self, tone: LiquidTone) -> Self {
        self.tone = tone;
        self
    }
    /// Without the plate with the number. It is still read aloud.
    pub fn hide_value(mut self) -> Self {
        self.silent = true;
        self
    }
}
/// A flange at one end: two plates face to face, and the nuts that stand out.
fn flange(left: bool) -> impl IntoElement {
    let nut = || div().size(px(6.)).rounded(px(2.)).bg(hex(0x6D6A86));
    let plate = |ground, shade| {
        div().flex_1().h_full().rounded(px(3.)).bg(hex(ground)).shadow(vec![shadow(0., -6., 0., 0., hex(shade), true)])
    };
    div()
        .relative()
        .flex_none()
        .w(px(20.))
        .h(px(44.))
        .child(
            div()
                .absolute()
                .top(px(4.))
                .h(px(36.))
                .map(|d| if left { d.left(px(-3.)) } else { d.right(px(-3.)) })
                .flex()
                .flex_col()
                .justify_between()
                .child(nut())
                .child(nut()),
        )
        .child(div().relative().size_full().flex().gap(px(2.)).child(plate(0xA9AEB6, 0x807E94)).child(plate(0x9AA0A8, 0x76748B)))
}
impl RenderOnce for PipeProgress {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (base, shade, ink) = self.tone.paint();
        let far = self.value.map(|v| spring((self.id.clone(), "fill"), v, 260., 0.001, window, cx));
        let readout: SharedString = match (self.value, self.words) {
            (_, Some(words)) => words,
            (Some(value), None) => format!("{:.0}%", value * 100.).into(),
            (None, None) => "Flowing".into(),
        };
        let run = div().absolute().top_0().bottom_0().rounded_full().bg(base).shadow(vec![shadow(0., -3., 0., 0., shade, true)]);
        let run = match far {
            Some(far) => (far > 0.).then(|| run.left_0().w(relative(far))),
            None if cx.reduce_motion() => Some(run.left_0().w_full()),
            None => {
                let at = cycle((self.id.clone(), "flow"), Duration::from_millis(1500), window, cx);
                let at = at * at * (3. - 2. * at);
                // Two fifths of the glass, from left of it to right of it. Only what is inside is drawn.
                let from = -0.44 + 1.76 * at;
                let (left, right) = (from.clamp(0., 1.), (from + 0.4).clamp(0., 1.));
                (right - left > 0.01).then(|| run.left(relative(left)).w(relative(right - left)))
            }
        };
        let glass = div()
            .relative()
            .w_full()
            .h(px(20.))
            .overflow_hidden()
            .rounded_full()
            .bg(hex(0x2F2A44))
            .children(run)
            .children((1..5).map(|n| {
                div()
                    .absolute()
                    .top_0()
                    .left(relative(n as f32 / 5.))
                    .ml(px(-1.))
                    .w(px(2.))
                    .h(px(8.))
                    .rounded_b_full()
                    .bg(hex(0x9AA0A8))
            }));
        let pipe = div()
            .id((self.id.clone(), "pipe"))
            .role(Role::ProgressIndicator)
            .aria_label(self.label.clone())
            .aria_value(readout.clone())
            .when_some(self.value, |d, v| {
                d.aria_numeric_value((v * 100.).round() as f64).aria_min_numeric_value(0.).aria_max_numeric_value(100.)
            })
            .relative()
            .flex()
            .items_center()
            .h(px(48.))
            .child(
                div()
                    .absolute()
                    .left(px(12.))
                    .right(px(12.))
                    .bottom(px(3.))
                    .h(px(12.))
                    .rounded_full()
                    .bg(if t.dark { hex(0x000000).opacity(0.45) } else { hex(0x2C1E52).opacity(0.2) }),
            )
            .child(flange(true))
            .child(
                div()
                    .relative()
                    .flex()
                    .flex_1()
                    .min_w_0()
                    .items_center()
                    .h(px(32.))
                    .px(px(6.))
                    .bg(hex(0x9AA0A8))
                    .shadow(vec![shadow(0., -5., 0., 0., hex(0x7D7B91), true)])
                    .child(glass),
            )
            .child(flange(false));
        div()
            .flex()
            .flex_col()
            .w_full()
            .gap(px(8.))
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_between()
                    .gap(px(12.))
                    .text_size(px(14.))
                    .line_height(px(20.))
                    .font_weight(FontWeight::BOLD)
                    .child(div().min_w_0().child(self.label))
                    .when(!self.silent, |d| {
                        d.child(figures(
                            div()
                                .flex_none()
                                .px(px(8.))
                                .py(px(2.))
                                .rounded(px(6.))
                                .bg(base)
                                .text_color(ink)
                                .text_size(px(12.))
                                .line_height(px(16.))
                                .font_weight(FontWeight::EXTRA_BOLD)
                                .shadow(vec![shadow(0., -2., 0., 0., hex(0x2C1E52).opacity(0.24), true)])
                                .child(readout),
                        ))
                    }),
            )
            .child(pipe)
    }
}
