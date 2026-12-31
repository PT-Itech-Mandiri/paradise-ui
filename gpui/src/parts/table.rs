use super::list::{ListState, go_with_keys};
use crate::colour::mix;
use crate::skin::{Skin as _, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, Corners, Div, ElementId, Entity, FontWeight, Pixels, Role, SharedString, Window, div, px, uniform_list};
use std::rc::Rc;

/// Which way a column is sorted.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Sort {
    Up,
    Down,
}
/// One column of a [`Table`].
#[derive(Clone)]
pub struct Column {
    name: SharedString,
    width: Option<Pixels>,
    share: f32,
    end: bool,
    sort: Option<Option<Sort>>,
}
impl Column {
    /// It takes its share of the room that is left.
    pub fn new(name: impl Into<SharedString>) -> Self {
        Self { name: name.into(), width: None, share: 1., end: false, sort: None }
    }
    /// Always as wide as this.
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = Some(width);
        self
    }
    /// How much of the room that is left it takes, beside the 1 of the others.
    pub fn share(mut self, share: f32) -> Self {
        self.share = share;
        self
    }
    /// At the right, for numbers.
    pub fn end(mut self) -> Self {
        self.end = true;
        self
    }
    /// Pressing its name asks for another order. `None` while the table is sorted by another column.
    pub fn sort(mut self, now: Option<Sort>) -> Self {
        self.sort = Some(now);
        self
    }
}
type Cell = Rc<dyn Fn(usize, usize, &mut Window, &mut App) -> AnyElement>;
type Choose = Rc<dyn Fn(usize, &mut Window, &mut App)>;

/// Rows and columns. Only the rows in sight are made, so a hundred thousand are as quick as ten. Give it a height, or room to
/// grow in. The keys and the chosen row are in the same [`ListState`] as those of a list.
#[derive(IntoElement)]
pub struct Table {
    state: Entity<ListState>,
    label: SharedString,
    columns: Vec<Column>,
    cell: Cell,
    on_choose: Option<Choose>,
    on_sort: Option<Choose>,
}
impl Table {
    /// `cell` is asked for the row and the column.
    pub fn new<E: IntoElement>(
        state: &Entity<ListState>,
        label: impl Into<SharedString>,
        cell: impl Fn(usize, usize, &mut Window, &mut App) -> E + 'static,
    ) -> Self {
        Self {
            state: state.clone(),
            label: label.into(),
            columns: vec![],
            cell: Rc::new(move |row, column, window, cx| cell(row, column, window, cx).into_any_element()),
            on_choose: None,
            on_sort: None,
        }
    }
    pub fn column(mut self, column: Column) -> Self {
        self.columns.push(column);
        self
    }
    /// A press on a row, or Enter on it.
    pub fn on_choose(mut self, then: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_choose = Some(Rc::new(then));
        self
    }
    /// A press on the name of a column with [`Column::sort`]. Sort your rows and draw again.
    pub fn on_sort(mut self, then: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_sort = Some(Rc::new(then));
        self
    }
}
/// The box of one cell, the same in the head and in the rows, so they stand under each other.
fn place(column: &Column, i: usize, count: usize, t: &Theme) -> Div {
    let (m, s) = (&t.metrics, &t.shape);
    div()
        .flex()
        .items_center()
        .h_full()
        .min_w_0()
        .overflow_hidden()
        .pl(if i == 0 { s.box_x } else { m.pad_cell })
        .pr(if i + 1 == count { s.box_x } else { m.pad_cell })
        .when(column.end, |d| d.justify_end())
        .when(i + 1 < count && s.cell_line > px(0.), |d| d.border_r(s.cell_line).border_color(t.colours.border))
        .map(|d| match column.width {
            Some(width) => d.flex_none().w(width),
            None => {
                let mut d = d.flex_1();
                d.style().flex_grow = Some(column.share);
                d
            }
        })
}
impl RenderOnce for Table {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let id: ElementId = ("table", self.state.entity_id()).into();
        let (count, focus, scroll) = self.state.read(cx).parts();
        let ringed = focus.is_focused(window) && window.last_input_was_keyboard();
        let wide = self.columns.len();
        let head = div()
            .id("head")
            .role(Role::Row)
            .flex()
            .flex_none()
            .w_full()
            .h(m.h_row * 0.88)
            .bg(s.th_bg)
            .border_b(s.row_line)
            .border_color(c.border)
            .text_size(m.fs_small)
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(s.th_ink)
            .whitespace_nowrap()
            .children(self.columns.iter().enumerate().map(|(i, column)| {
                let one = place(column, i, wide, &t).id(i).role(Role::ColumnHeader).aria_column_index(i);
                let Some(now) = column.sort else {
                    return one.child(column.name.clone()).into_any_element();
                };
                let then = self.on_sort.clone();
                let (icon, colour) = match now {
                    Some(Sort::Up) => (Icon::ChevronUp, c.foreground),
                    Some(Sort::Down) => (Icon::ChevronDown, c.foreground),
                    None => (Icon::Selector, c.muted_foreground),
                };
                let over = c.foreground;
                one.child(
                    div()
                        .id("sort")
                        .role(Role::Button)
                        .aria_label(SharedString::from(match now {
                            Some(Sort::Up) => format!("{}, sorted upwards", column.name),
                            Some(Sort::Down) => format!("{}, sorted downwards", column.name),
                            None => format!("{}, not sorted", column.name),
                        }))
                        .tab_index(0)
                        .flex()
                        .items_center()
                        .gap(px(4.))
                        .rounded(px(3.))
                        .cursor_pointer()
                        .hover(move |d| d.text_color(over))
                        .focus_visible(|d| d.bg(c.accent).text_color(c.accent_foreground))
                        .child(column.name.clone())
                        .child(icon.size(px(14.)).colour(colour))
                        .on_click(move |_, window, cx| {
                            if let Some(then) = &then {
                                then(i, window, cx)
                            }
                        }),
                )
                .into_any_element()
            }));
        let (keys, choose) = go_with_keys(&self.state, self.on_choose.clone());
        let pressed = self.on_choose.is_some();
        let (state, columns, cell) = (self.state.clone(), Rc::new(self.columns), self.cell);
        let rows = uniform_list("rows", count, move |range, window, cx| {
            let t = Theme::of(cx);
            let (at, chosen, focused) = state.read(cx).now(window);
            range
                .map(|i| {
                    let (c, s) = (&t.colours, &t.shape);
                    let is = chosen == Some(i);
                    let last = i + 1 == count;
                    let ground = if is {
                        mix(c.card, c.link, 0.09)
                    } else if i % 2 == 1 {
                        s.row_alt
                    } else {
                        crate::colour::CLEAR
                    };
                    let (over, choose) = (c.accent, choose.clone());
                    // The last row follows the corners of the card it is in: GPUI cuts off only in straight lines.
                    let low = if last { (s.r_box - s.bw_box.top).max(px(0.)) } else { px(0.) };
                    let cells: Vec<_> = columns
                        .iter()
                        .enumerate()
                        .map(|(n, column)| {
                            place(column, n, columns.len(), &t)
                                .id(n)
                                .role(Role::Cell)
                                .aria_column_index(n)
                                .child(cell(i, n, window, cx))
                        })
                        .collect();
                    div()
                        .id(i)
                        .role(Role::Row)
                        .aria_row_index(i + 1)
                        .aria_selected(is)
                        .relative()
                        .flex()
                        .w_full()
                        .h(t.metrics.h_row)
                        .corners(&Corners { bottom_left: low, bottom_right: low, ..Corners::default() })
                        .bg(ground)
                        .when(!last, |d| d.border_b_1().border_color(c.border))
                        .hover(move |d| d.bg(over))
                        .when(pressed, |d| d.cursor_pointer().on_click(move |_, window, cx| choose(i, window, cx)))
                        .children(cells)
                        .when(focused && at == i, |d| {
                            d.child(
                                div()
                                    .absolute()
                                    .inset_0()
                                    .border_2()
                                    .border_color(c.ring)
                                    .corners(&Corners { bottom_left: low, bottom_right: low, ..Corners::default() }),
                            )
                        })
                })
                .collect()
        })
        .track_scroll(&scroll)
        .flex_1()
        .min_h_0();
        div()
            .id(id)
            .role(Role::Table)
            .aria_label(self.label)
            .aria_row_count(count + 1)
            .aria_column_count(wide)
            .relative()
            .flex()
            .flex_col()
            .size_full()
            .min_h_0()
            .text_size(m.fs_control)
            .child(head)
            .child(
                div()
                    .id("body")
                    .track_focus(&focus)
                    .on_key_down(keys)
                    .relative()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_h_0()
                    .child(rows)
                    .when(ringed && count == 0, |d| d.child(ring(&t, px(0.), px(-2.)))),
            )
    }
}
