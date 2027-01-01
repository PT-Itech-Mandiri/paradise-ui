use super::base::figures;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, FontWeight, Role, SharedString, Window, div, px};

/// The colour of the mark of a [`TimelineItem`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum TimelineTone {
    #[default]
    Usual,
    Primary,
    Success,
    Warning,
    Destructive,
}
/// One thing that happened.
pub struct TimelineItem {
    title: SharedString,
    time: Option<SharedString>,
    icon: Option<Icon>,
    tone: TimelineTone,
    children: Vec<AnyElement>,
}
impl TimelineItem {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self { title: title.into(), time: None, icon: None, tone: TimelineTone::default(), children: vec![] }
    }
    pub fn time(mut self, time: impl Into<SharedString>) -> Self {
        self.time = Some(time.into());
        self
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    pub fn tone(mut self, tone: TimelineTone) -> Self {
        self.tone = tone;
        self
    }
}
impl ParentElement for TimelineItem {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(more);
    }
}
/// What happened, the newest first or last, on one line.
#[derive(IntoElement, Default)]
pub struct Timeline(Vec<TimelineItem>);
impl Timeline {
    pub fn new() -> Self {
        Self::default()
    }
    pub fn item(mut self, item: TimelineItem) -> Self {
        self.0.push(item);
        self
    }
}
impl RenderOnce for Timeline {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let count = self.0.len();
        let items = self.0.into_iter().enumerate().map(|(i, item)| {
            let (ground, ink) = match item.tone {
                TimelineTone::Usual => (c.muted, c.foreground),
                TimelineTone::Primary => (c.primary, c.primary_foreground),
                TimelineTone::Success => (c.success_soft, c.success),
                TimelineTone::Warning => (c.warning_soft, c.warning),
                TimelineTone::Destructive => (c.destructive_soft, c.destructive),
            };
            let dot = match item.icon {
                Some(icon) => icon.size(px(16.)).colour(ink).into_any_element(),
                None => div().size(px(8.)).rounded_full().bg(ink).into_any_element(),
            };
            let last = i + 1 == count;
            div()
                .id(i)
                .role(Role::ListItem)
                .relative()
                .flex()
                .gap(px(12.))
                .when(!last, |d| d.pb(px(16.)))
                .when(!last, |d| {
                    d.child(div().absolute().top(px(28.)).bottom_0().left(px(13.)).w(px(2.)).bg(c.border))
                })
                .child(
                    div()
                        .flex()
                        .flex_none()
                        .items_center()
                        .justify_center()
                        .size(px(28.))
                        .rounded_full()
                        .border_1()
                        .border_color(s.fill_line)
                        .bg(ground)
                        .child(dot),
                )
                .child(
                    div()
                        .flex()
                        .flex_col()
                        .flex_1()
                        .min_w_0()
                        .pt(px(2.))
                        .child(div().line_height(m.fs_control * 1.375).font_weight(FontWeight::SEMIBOLD).child(item.title))
                        .children(item.time.map(|time| {
                            figures(div().text_size(m.fs_small).line_height(m.fs_small * 1.5).text_color(c.muted_foreground))
                                .child(time)
                        }))
                        .when(!item.children.is_empty(), |d| {
                            d.child(div().mt(px(6.)).text_color(c.muted_foreground).children(item.children))
                        }),
                )
        });
        div().flex().flex_col().w_full().text_size(m.fs_control).children(items)
    }
}
