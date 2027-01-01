use super::base::Give;
use super::sort::{Sort, place_of};
use crate::{Pagination, Theme, page_rows};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// One line of a [`SortableList`].
pub struct SortItem {
    id: SharedString,
    name: SharedString,
    content: Option<AnyElement>,
}
impl SortItem {
    /// `name` is what it is called when it is moved, and what stands in its line when you give it nothing else.
    pub fn new(id: impl Into<SharedString>, name: impl Into<SharedString>) -> Self {
        Self { id: id.into(), name: name.into(), content: None }
    }
    pub fn child(mut self, content: impl IntoElement) -> Self {
        self.content = Some(content.into_any_element());
        self
    }
}
/// Lines that are put in order: drag one, or take its grip with the keys, pick it up with space and move it with the arrows.
/// You keep the order: give the lines as they stand, and `on_change` says how they should.
#[derive(IntoElement)]
pub struct SortableList {
    id: ElementId,
    label: SharedString,
    items: Vec<SortItem>,
    size: Option<usize>,
    on_change: Option<Give<Vec<SharedString>>>,
}
impl SortableList {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), items: vec![], size: None, on_change: None }
    }
    pub fn item(mut self, item: SortItem) -> Self {
        self.items.push(item);
        self
    }
    /// So many lines to a page, with numbered pages under them.
    pub fn size(mut self, size: usize) -> Self {
        self.size = Some(size.max(1));
        self
    }
    /// Without it nothing can be moved.
    pub fn on_change(mut self, then: impl Fn(&Vec<SharedString>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for SortableList {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let lanes = vec![self.items.iter().map(|i| i.id.clone()).collect::<Vec<_>>()];
        let total = self.items.len();
        let sort = Sort {
            part: self.id.clone(),
            held: Sort::held(&self.id, window, cx),
            names: Rc::new(self.items.iter().map(|i| (i.id.clone(), i.name.clone())).collect()),
            grid: None,
            limits: Rc::new(vec![]),
            then: self.on_change.map(|then| -> super::sort::Reorder {
                Rc::new(move |next, window, cx| then(&next[0], window, cx))
            }),
            lanes: Rc::new(lanes),
        };
        let page = window.use_keyed_state((self.id.clone(), "page"), cx, |_, _| 1_usize);
        let size = self.size.unwrap_or(total.max(1));
        // A line carried past the end of a page takes the page with it.
        let held = sort.held.read(cx).id.clone();
        if let Some((_, i)) = held.and_then(|id| place_of(&sort.lanes, &id)) {
            page.update(cx, |p, _| *p = i / size + 1);
        }
        let now = (*page.read(cx)).min(total.div_ceil(size).max(1));
        let shown = page_rows(now, total, size);
        let lines: Vec<_> = self
            .items
            .into_iter()
            .enumerate()
            .filter(|(i, _)| shown.contains(i))
            .map(|(i, item)| {
                let grip = sort.grip(&item.id, window, cx);
                let line = div()
                    .id((self.id.clone(), item.id.clone()))
                    .role(Role::ListItem)
                    .aria_label(item.name.clone())
                    .flex()
                    .items_center()
                    .gap(px(8.))
                    .min_w_0()
                    .py(px(8.))
                    .pr(px(12.))
                    .pl(px(6.))
                    .rounded(s.r_control.min(px(14.)))
                    .border_1()
                    .border_color(c.border)
                    .bg(c.card)
                    .text_color(c.card_foreground)
                    .child(grip)
                    .child(div().flex_1().min_w_0().child(match item.content {
                        Some(content) => content,
                        None => div().truncate().child(item.name).into_any_element(),
                    }));
                sort.item(line, &item.id, 0, i, true)
            })
            .collect();
        let pages = self.size.filter(|size| total > *size).map(|size| {
            Pagination::new((self.id.clone(), "pages"), now, total, size).on_page(move |to, _, cx| {
                page.update(cx, |p, cx| {
                    *p = to;
                    cx.notify();
                })
            })
        });
        div()
            .flex()
            .flex_col()
            .gap(px(12.))
            .w_full()
            .min_w_0()
            .text_size(m.fs_control)
            .child(div().id(self.id).role(Role::List).aria_label(self.label).flex().flex_col().gap(px(6.)).children(lines))
            .children(pages)
            .child(sort.said(cx))
    }
}
