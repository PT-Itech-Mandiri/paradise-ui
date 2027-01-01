use super::base::Give;
use super::sort::{Reorder, Sort};
use crate::Theme;
use crate::skin::{Skin as _, inside};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Role, SharedString, Window, div, px};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// One tile of a [`Bento`].
pub struct BentoItem {
    id: SharedString,
    name: SharedString,
    cols: u16,
    rows: u16,
    content: Vec<AnyElement>,
}
impl BentoItem {
    /// `name` is what it is called when it is moved.
    pub fn new(id: impl Into<SharedString>, name: impl Into<SharedString>) -> Self {
        Self { id: id.into(), name: name.into(), cols: 1, rows: 1, content: vec![] }
    }
    /// How many of the four columns it takes: 1, 2 or 4. A narrower grid gives it what it has.
    pub fn cols(mut self, cols: u16) -> Self {
        self.cols = cols.clamp(1, 4);
        self
    }
    /// One or two rows high.
    pub fn rows(mut self, rows: u16) -> Self {
        self.rows = rows.clamp(1, 2);
        self
    }
}
impl ParentElement for BentoItem {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.content.extend(more);
    }
}
/// Tiles of different sizes in a grid that follows the room it is given: one column, two, then four. With
/// [`Bento::on_change`] they can be put in another order, by hand or with the keys.
#[derive(IntoElement)]
pub struct Bento {
    id: ElementId,
    label: SharedString,
    items: Vec<BentoItem>,
    on_change: Option<Give<Vec<SharedString>>>,
}
impl Bento {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), items: vec![], on_change: None }
    }
    pub fn item(mut self, item: BentoItem) -> Self {
        self.items.push(item);
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Vec<SharedString>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Bento {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let wide = window.use_keyed_state((self.id.clone(), "wide"), cx, |_, _| px(0.));
        let across: u16 = match *wide.read(cx) {
            w if w >= px(768.) => 4,
            w if w >= px(448.) || w == px(0.) => 2,
            _ => 1,
        };
        let movable = self.on_change.is_some();
        let sort = Sort {
            part: self.id.clone(),
            held: Sort::held(&self.id, window, cx),
            names: Rc::new(self.items.iter().map(|i| (i.id.clone(), i.name.clone())).collect()),
            grid: Some(across as usize),
            limits: Rc::new(vec![]),
            lanes: Rc::new(vec![self.items.iter().map(|i| i.id.clone()).collect()]),
            then: self.on_change.map(|then| -> Reorder { Rc::new(move |next, window, cx| then(&next[0], window, cx)) }),
        };
        let tiles: Vec<_> = self
            .items
            .into_iter()
            .enumerate()
            .map(|(i, item)| {
                let grip = movable.then(|| div().absolute().top(px(8.)).right(px(8.)).child(sort.grip(&item.id, window, cx)));
                let tile = div()
                    .id((self.id.clone(), item.id.clone()))
                    .role(Role::ListItem)
                    .aria_label(item.name)
                    .col_span(item.cols.min(across))
                    .row_span(item.rows)
                    .relative()
                    .flex()
                    .flex_col()
                    .min_w_0()
                    .min_h(px(128. * item.rows as f32) + m.gap_box * (item.rows - 1) as f32)
                    .rounded(s.r_box)
                    .lines(&s.bw_box, c.edge)
                    .bg(c.card)
                    .text_color(c.card_foreground)
                    .shadow(inside(&s.sh_box, s.bw_box.top))
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .flex_1()
                            .min_w_0()
                            .px(s.box_x)
                            .py(m.pad_box)
                            .when(movable, |d| d.pr(px(44.)))
                            .children(item.content),
                    )
                    .children(grip);
                sort.item(tile, &item.id, 0, i, false)
            })
            .collect();
        div()
            .w_full()
            .min_w_0()
            .text_size(m.fs_control)
            .child(div().id(self.id).role(Role::List).aria_label(self.label).grid().grid_cols(across).gap(m.gap_box).children(tiles))
            .child(sort.said(cx))
            .on_prepaint(move |b, window, cx| {
                let moved = wide.update(cx, |w, _| std::mem::replace(w, b.size.width) != b.size.width);
                if moved {
                    let wide = wide.clone();
                    window.on_next_frame(move |_, cx| wide.update(cx, |_, cx| cx.notify()));
                }
            })
    }
}
