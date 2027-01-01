use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px};

/// One question of a form: its words, the control, help and what is wrong. The control is what you put in it.
#[derive(IntoElement)]
pub struct Field {
    id: ElementId,
    label: Option<SharedString>,
    optional: bool,
    help: Option<SharedString>,
    error: Option<SharedString>,
    disabled: bool,
    children: Vec<AnyElement>,
}
impl Field {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), label: None, optional: false, help: None, error: None, disabled: false, children: vec![] }
    }
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
    /// Says after the words that it may be left empty.
    pub fn optional(mut self) -> Self {
        self.optional = true;
        self
    }
    /// A quiet line under the control.
    pub fn help(mut self, help: impl Into<SharedString>) -> Self {
        self.help = Some(help.into());
        self
    }
    /// What is wrong. `None` while nothing is. Mark the control too, with its `invalid`.
    pub fn error(mut self, error: Option<impl Into<SharedString>>) -> Self {
        self.error = error.map(Into::into);
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}
impl ParentElement for Field {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(more);
    }
}
impl RenderOnce for Field {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let small = |ink| div().text_size(m.fs_small).line_height(m.fs_small * 1.5).text_color(ink);
        let label = self.label.clone().map(|label| {
            let words = div()
                .flex()
                .gap(px(4.))
                .text_size(m.fs_control)
                .font_weight(FontWeight::SEMIBOLD)
                .child(label)
                .when(self.optional, |d| {
                    d.child(div().font_weight(FontWeight::NORMAL).text_color(c.muted_foreground).child("(optional)"))
                });
            if self.disabled { words.opacity(0.6) } else { words }
        });
        div()
            .id(self.id)
            .role(Role::Group)
            .when_some(self.label, |d, label| d.aria_label(label))
            .flex()
            .flex_col()
            .items_start()
            .gap(px(6.))
            .w_full()
            .min_w_0()
            .children(label)
            .child(div().flex().flex_col().items_start().w_full().children(self.children))
            .children(self.help.map(|help| small(c.muted_foreground).child(help)))
            .children(self.error.map(|error| {
                small(c.destructive)
                    .id("error")
                    .role(Role::Alert)
                    .aria_label(error.clone())
                    .flex()
                    .items_start()
                    .gap(px(6.))
                    .font_weight(FontWeight::MEDIUM)
                    .child(div().mt(m.fs_small * 0.2).child(Icon::AlertCircle.size(m.fs_small * 1.1).colour(c.destructive)))
                    .child(div().min_w_0().child(error))
            }))
    }
}
/// Fields that belong together, under a name of their own.
#[derive(IntoElement)]
pub struct FieldSet {
    legend: SharedString,
    children: Vec<AnyElement>,
}
impl FieldSet {
    pub fn new(legend: impl Into<SharedString>) -> Self {
        Self { legend: legend.into(), children: vec![] }
    }
}
impl ParentElement for FieldSet {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(more);
    }
}
impl RenderOnce for FieldSet {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        div()
            .flex()
            .flex_col()
            .gap(px(12.))
            .w_full()
            .min_w_0()
            .child(div().text_size(t.metrics.fs_control).font_weight(FontWeight::SEMIBOLD).child(self.legend))
            .children(self.children)
    }
}
/// Fields beside each other where there is room.
#[derive(IntoElement, Default)]
pub struct FieldGroup(Vec<AnyElement>);
impl FieldGroup {
    pub fn new() -> Self {
        Self::default()
    }
}
impl ParentElement for FieldGroup {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.0.extend(more);
    }
}
impl RenderOnce for FieldGroup {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        div()
            .flex()
            .flex_wrap()
            .items_start()
            .gap(t.metrics.gap_box)
            .w_full()
            .children(self.0.into_iter().map(|one| div().flex_1().min_w(px(208.)).child(one)))
    }
}
