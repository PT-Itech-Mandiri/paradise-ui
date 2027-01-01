use super::base::figures;
use super::sort::{Lanes, Reorder, Sort};
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// One card of a [`KanbanColumn`].
pub struct KanbanCard {
    id: SharedString,
    name: SharedString,
    content: Vec<AnyElement>,
}
impl KanbanCard {
    /// `name` is what it is called when it is moved, and what is on it when you give it nothing else.
    pub fn new(id: impl Into<SharedString>, name: impl Into<SharedString>) -> Self {
        Self { id: id.into(), name: name.into(), content: vec![] }
    }
}
impl ParentElement for KanbanCard {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.content.extend(more);
    }
}
/// One column of a [`Kanban`].
pub struct KanbanColumn {
    id: SharedString,
    title: SharedString,
    limit: Option<usize>,
    cards: Vec<KanbanCard>,
}
impl KanbanColumn {
    pub fn new(id: impl Into<SharedString>, title: impl Into<SharedString>) -> Self {
        Self { id: id.into(), title: title.into(), limit: None, cards: vec![] }
    }
    /// The most cards it takes. A full column refuses another one.
    pub fn limit(mut self, limit: usize) -> Self {
        self.limit = Some(limit);
        self
    }
    pub fn card(mut self, card: KanbanCard) -> Self {
        self.cards.push(card);
        self
    }
}
/// Columns of cards. Cards move within a column and between columns, by hand or with the keys: space picks up, up and down
/// move, left and right change the column, Escape puts it back. You keep the cards: `on_change` gets the ids of the cards in
/// each column, as they should stand.
#[derive(IntoElement)]
pub struct Kanban {
    id: ElementId,
    label: SharedString,
    columns: Vec<KanbanColumn>,
    on_change: Option<Reorder>,
}
impl Kanban {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), columns: vec![], on_change: None }
    }
    pub fn column(mut self, column: KanbanColumn) -> Self {
        self.columns.push(column);
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Lanes, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Kanban {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let sort = Sort {
            part: self.id.clone(),
            held: Sort::held(&self.id, window, cx),
            names: Rc::new(self.columns.iter().flat_map(|c| &c.cards).map(|k| (k.id.clone(), k.name.clone())).collect()),
            grid: None,
            limits: Rc::new(self.columns.iter().map(|c| c.limit).collect()),
            lanes: Rc::new(self.columns.iter().map(|c| c.cards.iter().map(|k| k.id.clone()).collect()).collect()),
            then: self.on_change,
        };
        let corner = s.r_control.min(px(14.));
        let columns: Vec<_> = self
            .columns
            .into_iter()
            .enumerate()
            .map(|(lane, column)| {
                let count = column.cards.len();
                let full = column.limit.is_some_and(|l| count >= l);
                let key: ElementId = (self.id.clone(), column.id.clone()).into();
                let cards: Vec<_> = column
                    .cards
                    .into_iter()
                    .enumerate()
                    .map(|(i, card)| {
                        let grip = sort.grip(&card.id, window, cx);
                        let content = if card.content.is_empty() {
                            vec![card.name.clone().into_any_element()]
                        } else {
                            card.content
                        };
                        let one = div()
                            .id((self.id.clone(), card.id.clone()))
                            .role(Role::ListItem)
                            .aria_label(card.name)
                            .flex()
                            .flex_none()
                            .items_start()
                            .gap(px(4.))
                            .min_w_0()
                            .py(px(8.))
                            .pl(px(12.))
                            .pr(px(6.))
                            .rounded(corner)
                            .border_1()
                            .border_color(c.border)
                            .bg(c.card)
                            .text_color(c.card_foreground)
                            .child(div().flex_1().min_w_0().py(px(2.)).children(content))
                            .child(grip);
                        sort.item(one, &card.id, lane, i, true)
                    })
                    .collect();
                let counted = figures(div())
                    .flex_none()
                    .px(px(8.))
                    .rounded_full()
                    .border_1()
                    .border_color(if full { c.warning } else { c.border })
                    .bg(c.card)
                    .text_size(m.fs_small)
                    .map(|d| if full { d.font_weight(FontWeight::SEMIBOLD) } else { d.text_color(c.muted_foreground) })
                    .child(match column.limit {
                        Some(limit) => format!("{count} / {limit}"),
                        None => count.to_string(),
                    });
                let list = div()
                    .id((key.clone(), "cards"))
                    .role(Role::List)
                    .aria_label(column.title.clone())
                    .flex()
                    .flex_col()
                    .flex_1()
                    .gap(px(8.))
                    .min_h(px(80.))
                    .max_h(px(384.))
                    .p(px(2.))
                    .overflow_y_scroll()
                    .children(cards)
                    .when(count == 0, |d| {
                        d.child(
                            div()
                                .flex()
                                .flex_1()
                                .items_center()
                                .justify_center()
                                .min_h(px(64.))
                                .rounded(corner)
                                .border_1()
                                .border_dashed()
                                .border_color(c.input)
                                .text_size(m.fs_small)
                                .text_color(c.muted_foreground)
                                .child("No cards"),
                        )
                    });
                let one = div()
                    .id(key)
                    .flex()
                    .flex_col()
                    .flex_grow(1.)
                    .flex_shrink_0()
                    .flex_basis(px(208.))
                    .min_w_0()
                    .max_w(px(256.))
                    .gap(px(8.))
                    .p(px(8.))
                    .rounded(s.r_box)
                    .border_1()
                    .border_color(c.border)
                    .bg(c.muted.opacity(c.muted.a * 0.5))
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .justify_between()
                            .gap(px(8.))
                            .px(px(4.))
                            .child(div().min_w_0().truncate().font_weight(FontWeight::SEMIBOLD).child(column.title))
                            .child(counted),
                    )
                    .child(list);
                sort.lane(one, lane)
            })
            .collect();
        div()
            .w_full()
            .min_w_0()
            .text_size(m.fs_control)
            .child(
                div()
                    .id(self.id)
                    .role(Role::Group)
                    .aria_label(self.label)
                    .flex()
                    .items_stretch()
                    .gap(px(12.))
                    .p(px(2.))
                    .pb(px(8.))
                    .overflow_x_scroll()
                    .children(columns),
            )
            .child(sort.said(cx))
    }
}
