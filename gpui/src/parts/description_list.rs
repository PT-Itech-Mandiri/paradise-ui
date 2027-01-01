use super::base::figures;
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, FontWeight, Role, SharedString, Window, div, px, relative};

/// Facts with their names.
#[derive(IntoElement, Default)]
pub struct DescriptionList {
    items: Vec<(SharedString, Option<AnyElement>)>,
    columns: u16,
}
impl DescriptionList {
    pub fn new() -> Self {
        Self::default()
    }
    pub fn item(mut self, term: impl Into<SharedString>, value: impl Into<SharedString>) -> Self {
        let value: SharedString = value.into();
        let value = (!value.is_empty()).then(|| value.into_any_element());
        self.items.push((term.into(), value));
        self
    }
    /// A value that is more than words, such as a badge.
    pub fn element(mut self, term: impl Into<SharedString>, value: impl IntoElement) -> Self {
        self.items.push((term.into(), Some(value.into_any_element())));
        self
    }
    /// Beside each other, two or three. Then the name stands over its value.
    pub fn columns(mut self, columns: u16) -> Self {
        self.columns = columns;
        self
    }
}
impl RenderOnce for DescriptionList {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let columns = self.columns.clamp(1, 3);
        let count = self.items.len();
        let rows = self.items.into_iter().enumerate().map(|(i, (term, value))| {
            let value = value.unwrap_or_else(|| div().text_color(c.muted_foreground).child("–").into_any_element());
            let name = div().min_w_0().text_color(c.muted_foreground).child(term);
            let value = figures(div().flex().min_w_0().font_weight(FontWeight::MEDIUM)).child(value);
            if columns == 1 {
                div()
                    .id(i)
                    .role(Role::Group)
                    .flex()
                    .items_center()
                    .gap(px(12.))
                    .min_h(m.h_item)
                    .py(px(6.))
                    .when(i + 1 < count, |d| d.border_b_1().border_color(c.border))
                    .child(name.flex_none().w(relative(0.4)))
                    .child(value.flex_1())
            } else {
                div()
                    .id(i)
                    .role(Role::Group)
                    .flex()
                    .flex_col()
                    .child(name.text_size(m.fs_small).line_height(m.fs_small * 1.5))
                    .child(value)
            }
        });
        let list = div().w_full().min_w_0().text_size(m.fs_control);
        if columns == 1 {
            list.flex().flex_col().children(rows)
        } else {
            list.grid().grid_cols(columns).gap_x(px(24.)).gap_y(px(16.)).children(rows)
        }
    }
}
