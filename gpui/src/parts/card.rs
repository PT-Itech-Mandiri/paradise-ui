use crate::skin::Skin as _;
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, Corners, FontWeight, SharedString, Window, div, px};

/// One subject on its own ground. Put rows and lines inside it, not another card.
#[derive(IntoElement, Default)]
pub struct Card {
    title: Option<SharedString>,
    text: Option<SharedString>,
    action: Vec<AnyElement>,
    body: Vec<AnyElement>,
    footer: Vec<AnyElement>,
    flush: bool,
    fill: bool,
}
impl Card {
    pub fn new() -> Self {
        Self::default()
    }
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
    /// A quiet line under the title.
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    /// Buttons or a badge at the end of the title.
    pub fn action(mut self, one: impl IntoElement) -> Self {
        self.action.push(one.into_any_element());
        self
    }
    pub fn footer(mut self, one: impl IntoElement) -> Self {
        self.footer.push(one.into_any_element());
        self
    }
    /// No room round the body, for a list or a table that goes from edge to edge.
    pub fn flush(mut self) -> Self {
        self.flush = true;
        self
    }
    /// As high as the room it stands in, for a list or a table that scrolls in it.
    pub fn fill(mut self) -> Self {
        self.fill = true;
        self
    }
}
impl ParentElement for Card {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.body.extend(more);
    }
}
impl RenderOnce for Card {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let head = self.title.is_some() || self.text.is_some() || !self.action.is_empty();
        let inner = (s.r_box - s.bw_box.top).max(px(0.));
        let line = m.fs_small * 1.5;
        div()
            .flex()
            .flex_col()
            .min_w_0()
            .when(self.fill, |d| d.flex_1().min_h_0())
            .plate(&s.bw_box, c.edge, s.r_box, c.card)
            .text_color(c.card_foreground)
            .text_size(m.fs_control)
            .shadow(s.sh_box.clone())
            .when(head, |d| {
                d.child(
                    div()
                        .flex()
                        .flex_none()
                        .items_center()
                        .gap(px(12.))
                        .min_h(m.h_sm + m.pad_box * 0.9)
                        .px(s.box_x)
                        .py(m.pad_box * 0.45)
                        .corners(&Corners { top_left: inner, top_right: inner, ..Corners::default() })
                        .bg(s.box_head)
                        .border_b(s.box_head_line)
                        .border_color(c.edge)
                        .child(
                            div()
                                .flex_1()
                                .min_w_0()
                                .children(self.title.map(|title| {
                                    div()
                                        .font_family(t.fonts.heading.clone())
                                        .font_weight(FontWeight(s.w_title))
                                        .text_size(t.title_size())
                                        .line_height(t.title_size() * 1.25)
                                        .child(title)
                                }))
                                .children(self.text.map(|text| {
                                    div()
                                        .text_size(m.fs_small)
                                        .line_height(line)
                                        .text_color(c.muted_foreground)
                                        .child(text)
                                })),
                        )
                        .child(div().flex().flex_none().items_center().gap(px(6.)).children(self.action)),
                )
            })
            .when(!self.body.is_empty(), |d| {
                d.child(
                    div()
                        .flex()
                        .flex_col()
                        .flex_1()
                        .min_w_0()
                        .min_h_0()
                        .when(!self.flush, |d| {
                            d.px(s.box_x)
                                .pt(if head { m.pad_box * 0.5 } else { m.pad_box })
                                .pb(m.pad_box)
                        })
                        .children(self.body),
                )
            })
            .when(!self.footer.is_empty(), |d| {
                d.child(
                    div()
                        .flex()
                        .flex_none()
                        .items_center()
                        .gap(px(8.))
                        .px(s.box_x)
                        .py(m.pad_box * 0.6)
                        .border_t_1()
                        .border_color(c.border)
                        .children(self.footer),
                )
            })
    }
}
