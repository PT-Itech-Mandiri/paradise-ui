use super::base::figures;
use super::machine::{Enamel, band, oval, paint, shade};
use crate::colour::hex;
use crate::draw::{Pen, around, drawing, turn};
use crate::motion::{since, spring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, black, div, px};
use std::time::Duration;

/// The order a fitter takes: the next bolt is the one furthest from all that are tight, so the flange closes evenly.
fn crosswise(n: usize) -> Vec<usize> {
    let apart = |a: usize, b: usize| a.abs_diff(b).min(n - a.abs_diff(b));
    let mut all = vec![0];
    while all.len() < n {
        let last = *all.last().unwrap_or(&0);
        let worth = |i: usize| all.iter().map(|&t| apart(i, t)).min().unwrap_or(0) * n + apart(i, last);
        let mut best = None;
        for i in (0..n).filter(|i| !all.contains(i)) {
            if best.is_none_or(|b| worth(i) > worth(b)) {
                best = Some(i);
            }
        }
        all.extend(best);
    }
    all
}
/// Progress in whole steps, as the bolts of a flange: each step tightens one, crosswise, and paints its mark. For papers
/// that have to be there or tests that have to pass, 3 to 16 of them.
#[derive(IntoElement)]
pub struct BoltRing {
    id: ElementId,
    label: SharedString,
    value: usize,
    max: usize,
    tone: Enamel,
    done: SharedString,
}
impl BoltRing {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), value: 0, max: 8, tone: Enamel::Teal, done: "Done".into() }
    }
    /// How many steps are through, and how many there are.
    pub fn value(mut self, value: usize, max: usize) -> Self {
        self.max = max.clamp(3, 16);
        self.value = value.min(self.max);
        self
    }
    pub fn tone(mut self, tone: Enamel) -> Self {
        self.tone = tone;
        self
    }
    /// Under the numbers when all are through.
    pub fn done(mut self, done: impl Into<SharedString>) -> Self {
        self.done = done.into();
        self
    }
}
impl RenderOnce for BoltRing {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        const SIZE: f32 = 176.;
        let k = SIZE / 200.;
        let t = Theme::of(cx);
        let (c, value, max) = (&t.colours, self.value, self.max);
        // What was there before the last change, so the bolts go one after another from there.
        let steps = window.use_keyed_state((self.id.clone(), "steps"), cx, |_, _| (value, value));
        let from = steps.update(cx, |(now, before), _| {
            if *now != value {
                (*before, *now) = (*now, value);
            }
            *before
        });
        let passed = since((self.id.clone(), "since"), value, Duration::from_millis(16 * 110), window, cx);
        let calm = cx.reduce_motion();
        let cap = paint(self.tone, &t).cap;
        let bolts: Vec<_> = crosswise(max)
            .into_iter()
            .enumerate()
            .map(|(step, place)| {
                let wait = Duration::from_millis(if calm { 0 } else { step.saturating_sub(from) as u64 * 110 });
                let tight = if passed >= wait { step < value } else { step < from };
                let at = spring(
                    (self.id.clone(), format!("bolt-{place}")),
                    if tight { 1. } else { 0. },
                    150.,
                    0.003,
                    window,
                    cx,
                );
                (around((0., 0.), 73., place as f32 / max as f32 * 360.), at)
            })
            .collect();
        let (dark, card, ink) = (t.dark, c.card, c.foreground);
        let size = if max > 12 { 0.86 } else { 1. };
        let picture = drawing(move |pen: &mut Pen| {
            let p = |x: f32, y: f32| ((x + 100.) * k, (y + 100.) * k);
            let pick = |light: u32, night: u32| hex(if dark { night } else { light });
            pen.fill(&oval(p(0., 7.), 92. * k, 92. * k), black().opacity(0.16));
            pen.disc(p(0., 4.), 94. * k, pick(0x7B8189, 0x43474E));
            pen.disc(p(0., 0.), 94. * k, pick(0xAAB0B8, 0x686D76));
            pen.disc(p(0., 0.), 52. * k, pick(0x8F959E, 0x565B63));
            pen.disc(p(0., 0.), 46. * k, card);
            shade(pen, p(0., 0.), 46. * k, 0.9, ink.opacity(0.18));
            for ((x, y), at) in &bolts {
                let up = (1. - at).max(0.);
                let (turned, lift) = (at * 180., -up * 6.);
                let s = size * k;
                let centre = p(*x, *y);
                let hex_at = |by: (f32, f32), angle: f32| -> Vec<(f32, f32)> {
                    [(10., 0.), (5., 8.66), (-5., 8.66), (-10., 0.), (-5., -8.66), (5., -8.66)]
                        .iter()
                        .map(|&(x, y)| {
                            let (x, y) = turn((x, y), (0., 0.), angle);
                            (centre.0 + (x + by.0) * s, centre.1 + (y + by.1) * s)
                        })
                        .collect()
                };
                pen.disc(centre, 13. * s, pick(0x8F959E, 0x50545C));
                pen.fill(&hex_at((up * 4., 1.5 + up * 6.), 0.), black().opacity(0.24));
                pen.fill(&hex_at((0., lift), turned), hex(0x4B4F57));
                pen.disc((centre.0, centre.1 + lift * s), 7.4 * s, hex(0x646973));
                let painted = (at * 5. - 4.).clamp(0., 1.);
                if painted > 0. {
                    let mark: Vec<_> = [(-9., -1.7), (9., -1.7), (9., 1.7), (-9., 1.7)]
                        .iter()
                        .map(|&(x, y)| {
                            let (x, y) = turn((x, y), (0., 0.), turned);
                            (centre.0 + x * s, centre.1 + (y + lift) * s)
                        })
                        .collect();
                    pen.fill(&mark, cap.opacity(painted));
                }
            }
            // A thin edge round the bore.
            pen.fill(&band(p(0., 0.), 46. * k, 47. * k, 0., 360.), black().opacity(0.08));
        });
        let words = if value >= max { self.done } else { self.label.clone() };
        div()
            .id(self.id)
            .role(Role::ProgressIndicator)
            .aria_label(format!("{}, {value} of {max}", self.label))
            .aria_numeric_value(value as f64)
            .aria_min_numeric_value(0.)
            .aria_max_numeric_value(max as f64)
            .relative()
            .flex_none()
            .size(px(SIZE))
            .child(picture.absolute().inset_0().size_full())
            .child(
                div()
                    .absolute()
                    .inset_0()
                    .flex()
                    .flex_col()
                    .items_center()
                    .justify_center()
                    .line_height(px(22.))
                    .child(
                        figures(div().flex().items_baseline())
                            .child(
                                div().text_size(px(23.)).font_weight(FontWeight::EXTRA_BOLD).child(value.to_string()),
                            )
                            .child(
                                div()
                                    .text_size(px(14.))
                                    .font_weight(FontWeight::BOLD)
                                    .text_color(c.muted_foreground)
                                    .child(format!("/{max}")),
                            ),
                    )
                    .child(
                        div()
                            .max_w(px(64.))
                            .text_center()
                            .text_size(px(11.))
                            .line_height(px(13.))
                            .font_weight(FontWeight::SEMIBOLD)
                            .text_color(c.muted_foreground)
                            .child(words),
                    ),
            )
    }
}
#[cfg(test)]
mod tests {
    use super::crosswise;
    #[test]
    fn a_flange_closes_crosswise() {
        assert_eq!(crosswise(4), [0, 2, 1, 3]);
        let mut all = crosswise(8);
        assert_eq!(all[1], 4);
        all.sort();
        assert_eq!(all, (0..8).collect::<Vec<_>>());
    }
}
