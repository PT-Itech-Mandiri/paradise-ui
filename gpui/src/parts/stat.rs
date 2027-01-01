use super::base::{figures, heading};
use crate::{Card, Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, FontWeight, SharedString, Window, div, px};

/// One number that matters.
#[derive(IntoElement)]
pub struct Stat {
    label: SharedString,
    value: SharedString,
    unit: Option<SharedString>,
    change: Option<f32>,
    good: bool,
    note: Option<SharedString>,
    icon: Option<Icon>,
    children: Vec<AnyElement>,
}
impl Stat {
    pub fn new(label: impl Into<SharedString>, value: impl Into<SharedString>) -> Self {
        Self {
            label: label.into(),
            value: value.into(),
            unit: None,
            change: None,
            good: true,
            note: None,
            icon: None,
            children: vec![],
        }
    }
    pub fn unit(mut self, unit: impl Into<SharedString>) -> Self {
        self.unit = Some(unit.into());
        self
    }
    /// By how many per cent it changed, with the sign.
    pub fn change(mut self, change: f32) -> Self {
        self.change = Some(change);
        self
    }
    /// Whether the change is a good one, since less is often better.
    pub fn good(mut self, good: bool) -> Self {
        self.good = good;
        self
    }
    /// Quiet words after the change.
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
}
impl ParentElement for Stat {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(more);
    }
}
impl RenderOnce for Stat {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        // A long figure gets smaller, never broken in the middle.
        let long = self.value.chars().count();
        let size = (m.fs_control * 1.9 * (9. / long.max(9) as f32)).max(m.fs_control);
        let change = self.change.map(|change| {
            let ink = if self.good { c.success } else { c.destructive };
            let arrow = if change < 0. { Icon::ArrowDownRight } else { Icon::ArrowUpRight };
            figures(div().flex().items_center().gap(px(2.)).font_weight(FontWeight::SEMIBOLD).text_color(ink))
                .child(arrow.size(px(16.)).colour(ink))
                .child(format!("{}%", change.abs()))
        });
        let words = div()
            .flex()
            .flex_col()
            .gap(px(4.))
            .px(t.shape.box_x)
            .py(m.pad_box * 0.85)
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_between()
                    .gap(px(8.))
                    .text_size(m.fs_small)
                    .line_height(m.fs_small * 1.5)
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(c.muted_foreground)
                    .child(div().min_w_0().truncate().child(self.label))
                    .children(self.icon.map(|i| i.size(px(18.)))),
            )
            .child(
                div()
                    .flex()
                    .items_baseline()
                    .gap(px(6.))
                    .child(figures(heading(&t, self.value).text_size(size).line_height(size * 1.25).whitespace_nowrap()))
                    .children(self.unit.map(|unit| {
                        div().font_weight(FontWeight::MEDIUM).text_color(c.muted_foreground).child(unit)
                    })),
            )
            .when(change.is_some() || self.note.is_some(), |d| {
                d.child(
                    div()
                        .flex()
                        .flex_wrap()
                        .items_center()
                        .gap_x(px(6.))
                        .text_size(m.fs_small)
                        .line_height(m.fs_small * 1.5)
                        .text_color(c.muted_foreground)
                        .children(change)
                        .children(self.note),
                )
            })
            .children(self.children);
        Card::new().flush().child(words)
    }
}
