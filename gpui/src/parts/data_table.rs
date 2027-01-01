use super::base::{pressable, room};
use crate::colour::{CLEAR, mix};
use crate::{ButtonSize, Checkbox, Icon, IconButton, Pagination, Skeleton, Theme, page_rows};
use gpui::prelude::*;
use gpui::{AnyElement, App, Div, ElementId, FontWeight, Pixels, Role, SharedString, Window, div, px};
use gpui_base::transition;
use std::cmp::Ordering;
use std::collections::BTreeSet;
use std::rc::Rc;

/// What a column is sorted by.
#[derive(Clone, Debug, PartialEq)]
pub enum SortKey {
    Number(f64),
    Words(SharedString),
}
/// Words without regard to capitals, and the numbers in them by size, so 9 comes before 10.
fn natural(a: &str, b: &str) -> Ordering {
    let (mut a, mut b) = (a.chars().peekable(), b.chars().peekable());
    loop {
        match (a.peek().copied(), b.peek().copied()) {
            (None, None) => return Ordering::Equal,
            (None, _) => return Ordering::Less,
            (_, None) => return Ordering::Greater,
            (Some(x), Some(y)) if x.is_ascii_digit() && y.is_ascii_digit() => {
                let take = |it: &mut std::iter::Peekable<std::str::Chars>| {
                    let mut n = String::new();
                    while let Some(c) = it.next_if(char::is_ascii_digit) {
                        n.push(c);
                    }
                    n.trim_start_matches('0').to_string()
                };
                let (x, y) = (take(&mut a), take(&mut b));
                match x.len().cmp(&y.len()).then_with(|| x.cmp(&y)) {
                    Ordering::Equal => {}
                    other => return other,
                }
            }
            (Some(x), Some(y)) => match x.to_lowercase().cmp(y.to_lowercase()) {
                Ordering::Equal => {
                    a.next();
                    b.next();
                }
                other => return other,
            },
        }
    }
}
/// The rows in the order of their keys. Equal ones stay as they were.
fn sorted(keys: &[SortKey], down: bool) -> Vec<usize> {
    let mut rows: Vec<usize> = (0..keys.len()).collect();
    rows.sort_by(|a, b| {
        let order = match (&keys[*a], &keys[*b]) {
            (SortKey::Number(x), SortKey::Number(y)) => x.total_cmp(y),
            (SortKey::Words(x), SortKey::Words(y)) => natural(x, y),
            (SortKey::Number(_), _) => Ordering::Less,
            _ => Ordering::Greater,
        };
        if down { order.reverse() } else { order }
    });
    rows
}
type Cell = Rc<dyn Fn(usize, &mut Window, &mut App) -> AnyElement>;
type Key = Rc<dyn Fn(usize) -> SortKey>;
/// One column of a [`DataTable`].
pub struct DataColumn {
    head: SharedString,
    cell: Cell,
    sort: Option<Key>,
    end: bool,
    width: Option<Pixels>,
    share: f32,
}
impl DataColumn {
    /// `cell` is asked for what stands in a row, by its place in your data.
    pub fn new<E: IntoElement>(head: impl Into<SharedString>, cell: impl Fn(usize, &mut Window, &mut App) -> E + 'static) -> Self {
        Self {
            head: head.into(),
            cell: Rc::new(move |row, window, cx| cell(row, window, cx).into_any_element()),
            sort: None,
            end: false,
            width: None,
            share: 1.,
        }
    }
    /// Gives what to sort by. Without it the column does not sort.
    pub fn sort(mut self, key: impl Fn(usize) -> SortKey + 'static) -> Self {
        self.sort = Some(Rc::new(key));
        self
    }
    /// Against the right edge, as numbers are.
    pub fn end(mut self) -> Self {
        self.end = true;
        self
    }
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = Some(width);
        self
    }
    /// How much of the free room it takes, beside the others.
    pub fn share(mut self, share: f32) -> Self {
        self.share = share;
        self
    }
}
type Chosen = Rc<dyn Fn(&BTreeSet<usize>, &mut Window, &mut App)>;
type Press = Rc<dyn Fn(usize, &mut Window, &mut App)>;
type Detail = Rc<dyn Fn(usize, &mut Window, &mut App) -> Option<AnyElement>>;
#[derive(Default)]
struct State {
    sort: Option<(usize, bool)>,
    page: usize,
    size: Option<usize>,
    rows: usize,
    opened: BTreeSet<usize>,
}
/// Rows that sort, can be chosen and come in numbered pages. Filter your data before you give its length: whatever sits above
/// the table decides what is in it, and another number of rows starts at page one.
#[derive(IntoElement)]
pub struct DataTable {
    id: ElementId,
    label: SharedString,
    rows: usize,
    columns: Vec<DataColumn>,
    size: usize,
    noun: Option<SharedString>,
    chosen: BTreeSet<usize>,
    on_chosen: Option<Chosen>,
    on_row: Option<Press>,
    name: Option<Rc<dyn Fn(usize) -> SharedString>>,
    loading: bool,
    empty: Option<AnyElement>,
    detail: Option<Detail>,
}
impl DataTable {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, rows: usize) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            rows,
            columns: vec![],
            size: 10,
            noun: None,
            chosen: BTreeSet::new(),
            on_chosen: None,
            on_row: None,
            name: None,
            loading: false,
            empty: None,
            detail: None,
        }
    }
    pub fn column(mut self, column: DataColumn) -> Self {
        self.columns.push(column);
        self
    }
    /// Rows to a page at the start.
    pub fn size(mut self, size: usize) -> Self {
        self.size = size.max(1);
        self
    }
    /// What the rows are called, such as "orders".
    pub fn noun(mut self, noun: impl Into<SharedString>) -> Self {
        self.noun = Some(noun.into());
        self
    }
    /// Boxes to choose rows with. You keep what is chosen, as places in your data.
    pub fn choose(mut self, chosen: BTreeSet<usize>, then: impl Fn(&BTreeSet<usize>, &mut Window, &mut App) + 'static) -> Self {
        self.chosen = chosen;
        self.on_chosen = Some(Rc::new(then));
        self
    }
    /// A press on a row.
    pub fn on_row(mut self, then: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_row = Some(Rc::new(then));
        self
    }
    /// What the box of a row is called.
    pub fn row_name(mut self, name: impl Fn(usize) -> SharedString + 'static) -> Self {
        self.name = Some(Rc::new(name));
        self
    }
    /// Grey lines in place of the rows.
    pub fn loading(mut self, loading: bool) -> Self {
        self.loading = loading;
        self
    }
    /// What stands there without rows.
    pub fn empty(mut self, empty: impl IntoElement) -> Self {
        self.empty = Some(empty.into_any_element());
        self
    }
    /// What a row shows under itself when it is opened. Nothing for a row without more.
    pub fn detail(mut self, detail: impl Fn(usize, &mut Window, &mut App) -> Option<AnyElement> + 'static) -> Self {
        self.detail = Some(Rc::new(detail));
        self
    }
}
fn place(column: &DataColumn, t: &Theme) -> Div {
    div()
        .flex()
        .items_center()
        .min_w_0()
        .px(t.metrics.pad_cell)
        .when(column.end, |d| d.justify_end())
        .map(|d| match column.width {
            Some(width) => d.flex_none().w(width),
            None => {
                let mut d = d.flex_1();
                d.style().flex_grow = Some(column.share);
                d
            }
        })
}
/// The narrow place of a box or an arrow before the columns.
fn lead() -> Div {
    div().flex().flex_none().items_center().justify_center().w(px(44.))
}
impl RenderOnce for DataTable {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let state = window.use_keyed_state((self.id.clone(), "table"), cx, |_, _| State::default());
        if state.read(cx).rows != self.rows {
            let rows = self.rows;
            state.update(cx, |s, _| (s.rows, s.page) = (rows, 1));
        }
        let (sort, page, size, opened) = {
            let s = state.read(cx);
            (s.sort, s.page, s.size.unwrap_or(self.size), s.opened.clone())
        };
        let order = match sort.and_then(|(i, down)| self.columns.get(i)?.sort.as_ref().map(|key| (key.clone(), down))) {
            Some((key, down)) => sorted(&(0..self.rows).map(|r| key(r)).collect::<Vec<_>>(), down),
            None => (0..self.rows).collect(),
        };
        let page = page.clamp(1, self.rows.div_ceil(size).max(1));
        let shown: Vec<usize> = order[page_rows(page, self.rows, size)].to_vec();
        let (chosen, on_chosen) = (Rc::new(self.chosen), self.on_chosen);
        // What a box says when it is pressed: the rows of it are added or taken away.
        let choose = |rows: Vec<usize>| {
            let (chosen, then) = (chosen.clone(), on_chosen.clone());
            move |on: &bool, window: &mut Window, cx: &mut App| {
                let mut next = (*chosen).clone();
                for row in &rows {
                    if *on { next.insert(*row) } else { next.remove(row) };
                }
                if let Some(then) = &then {
                    then(&next, window, cx)
                }
            }
        };
        let (boxes, detail) = (on_chosen.is_some(), self.detail);
        let edge = s.box_x - m.pad_cell;
        let line = || {
            div().flex().flex_none().items_center().w_full().px(edge).border_b_1().border_color(c.border)
        };
        let mut head = line().id("head").role(Role::Row).h(m.h_row).font_weight(FontWeight::SEMIBOLD).text_color(c.muted_foreground);
        if boxes {
            let here = shown.iter().filter(|r| chosen.contains(r)).count();
            head = head.child(lead().child(
                Checkbox::new((self.id.clone(), "all"), "Choose all rows on this page")
                    .hide_label()
                    .on(!shown.is_empty() && here == shown.len())
                    .partly(here > 0 && here < shown.len())
                    .on_change(choose(shown.clone())),
            ));
        }
        if detail.is_some() {
            head = head.child(lead());
        }
        let heads = self.columns.iter().enumerate().map(|(i, column)| {
            let cell = place(column, &t).id(i).role(Role::ColumnHeader);
            if column.sort.is_none() {
                return cell.child(column.head.clone()).into_any_element();
            }
            let now = sort.filter(|s| s.0 == i).map(|s| s.1);
            let words = match now {
                Some(false) => format!("{}, sorted upwards", column.head),
                Some(true) => format!("{}, sorted downwards", column.head),
                None => format!("{}, not sorted", column.head),
            };
            let state = state.clone();
            let press: super::base::Then = Rc::new(move |_, cx| {
                state.update(cx, |s, cx| {
                    s.sort = match s.sort {
                        Some((at, false)) if at == i => Some((i, true)),
                        Some((at, true)) if at == i => None,
                        _ => Some((i, false)),
                    };
                    s.page = 1;
                    cx.notify();
                })
            });
            let key: ElementId = (ElementId::from((self.id.clone(), "sort")), column.head.clone()).into();
            let (button, ringed) = pressable(&key, words, false, Some(press), window, cx);
            let half = transition((key.clone(), "turn"), if now == Some(true) { 0.5_f32 } else { 0. }, t.glide(), window, cx);
            let icon = match now {
                Some(_) => Icon::ArrowUp.size(px(16.)).colour(c.muted_foreground).turned(half).into_any_element(),
                None => div()
                    .opacity(0.45)
                    .child(Icon::ArrowsSort.size(px(16.)).colour(c.muted_foreground))
                    .into_any_element(),
            };
            let button = button
                .gap(px(4.))
                .rounded(s.r_item)
                .when(column.end, |d| d.flex_row_reverse())
                .when(ringed, |d| d.bg(c.accent).text_color(c.accent_foreground))
                .child(column.head.clone())
                .child(icon);
            cell.child(button).into_any_element()
        });
        let head = head.children(heads.collect::<Vec<_>>());

        let none = !self.loading && self.rows == 0;
        let mut body: Vec<AnyElement> = vec![];
        if self.loading {
            for i in 0..size {
                let mut row = line().h(m.h_row);
                if boxes {
                    row = row.child(lead());
                }
                if detail.is_some() {
                    row = row.child(lead());
                }
                body.push(
                    row.children(self.columns.iter().enumerate().map(|(n, column)| {
                        place(column, &t).id(i * 100 + n).child(Skeleton::new().width(px(96.)))
                    }))
                    .into_any_element(),
                );
            }
        } else {
            for &r in &shown {
                let is = chosen.contains(&r);
                let named = self.name.as_ref().map_or_else(|| SharedString::from(format!("row {}", r + 1)), |n| n(r));
                let more = detail.as_ref().and_then(|d| d(r, window, cx));
                let has_more = more.is_some();
                let open = opened.contains(&r);
                let mut row = line()
                    .id(("row", r))
                    .role(Role::Row)
                    .aria_selected(is)
                    .min_h(m.h_row)
                    .bg(if is { mix(c.card, c.link, 0.09) } else { CLEAR })
                    .hover(|d| d.bg(c.accent));
                if boxes {
                    row = row.child(lead().child(
                        Checkbox::new((ElementId::from((self.id.clone(), "choose")), r.to_string()), format!("Choose {named}"))
                            .hide_label()
                            .on(is)
                            .on_change(choose(vec![r])),
                    ));
                }
                if detail.is_some() {
                    let arrow = has_more.then(|| {
                        let state = state.clone();
                        IconButton::new(
                            (ElementId::from((self.id.clone(), "more")), r.to_string()),
                            if open { Icon::ChevronDown } else { Icon::ChevronRight },
                            format!("More of {named}"),
                        )
                        .size(ButtonSize::Small)
                        .on_click(move |_, _, cx| {
                            state.update(cx, |s, cx| {
                                if !s.opened.remove(&r) {
                                    s.opened.insert(r);
                                }
                                cx.notify();
                            })
                        })
                    });
                    row = row.child(lead().children(arrow));
                }
                row = row.children(
                    self.columns
                        .iter()
                        .enumerate()
                        .map(|(n, column)| place(column, &t).id(n).role(Role::Cell).child((column.cell)(r, window, cx)))
                        .collect::<Vec<_>>(),
                );
                if let Some(then) = self.on_row.clone() {
                    row = row.cursor_pointer().on_click(move |_, window, cx| then(r, window, cx));
                }
                body.push(row.into_any_element());
                if let Some(more) = more {
                    let key: ElementId = (ElementId::from((self.id.clone(), "detail")), r.to_string()).into();
                    let muted = c.muted.opacity(c.muted.a * 0.5);
                    let (x, edge_colour) = (s.box_x, c.border);
                    body.extend(
                        room(&key, open, &t, window, cx, move |_, _| {
                            div().w_full().px(x).py(px(12.)).bg(muted).border_b_1().border_color(edge_colour).child(more)
                        })
                        .map(IntoElement::into_any_element),
                    );
                }
            }
        }
        let pages = (self.rows > 0).then(|| {
            let (turn, resize) = (state.clone(), state.clone());
            let mut pages = Pagination::new((self.id.clone(), "pages"), page, self.rows, size)
                .sizes([self.size, 10, 25, 50])
                .on_page(move |to, _, cx| {
                    turn.update(cx, |s, cx| {
                        s.page = to;
                        cx.notify();
                    })
                })
                .on_size(move |to, _, cx| {
                    resize.update(cx, |s, cx| {
                        (s.size, s.page) = (Some(to), 1);
                        cx.notify();
                    })
                });
            if let Some(noun) = &self.noun {
                pages = pages.noun(noun.clone());
            }
            div().flex_none().w_full().px(s.box_x).py(px(10.)).child(pages)
        });
        div()
            .id(self.id)
            .role(Role::Table)
            .aria_label(self.label)
            .aria_row_count(self.rows + 1)
            .flex()
            .flex_col()
            .w_full()
            .min_w_0()
            .min_h_0()
            .text_size(m.fs_control)
            .child(head)
            .children(body)
            .children(self.empty.filter(|_| none).map(|empty| div().w_full().child(empty)))
            .children(pages)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn numbers_in_words_go_by_size() {
        assert_eq!(natural("SO-9", "SO-10"), Ordering::Less);
        assert_eq!(natural("b", "A"), Ordering::Greater);
        let keys: Vec<_> = ["10", "9", "9"].iter().map(|k| SortKey::Words((*k).into())).collect();
        assert_eq!(sorted(&keys, false), [1, 2, 0]);
        assert_eq!(sorted(&keys, true), [0, 1, 2], "equal rows keep their order");
    }
}
