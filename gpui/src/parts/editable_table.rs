use super::base::figures;
use super::sort::{Lanes, Reorder, Sort, place_of};
use crate::{InputEvent, InputState, Pagination, Theme, page_rows};
use gpui::prelude::*;
use gpui::{App, Div, ElementId, Entity, FontWeight, Pixels, Role, SharedString, Subscription, Window, div, px};
use std::rc::Rc;

/// One column of an [`EditableTable`].
pub struct EditColumn {
    head: SharedString,
    edit: bool,
    number: bool,
    end: bool,
    width: Option<Pixels>,
    share: f32,
}
impl EditColumn {
    pub fn new(head: impl Into<SharedString>) -> Self {
        Self { head: head.into(), edit: false, number: false, end: false, width: None, share: 1. }
    }
    /// Its cells can be changed where they stand.
    pub fn editable(mut self) -> Self {
        self.edit = true;
        self
    }
    /// Only a number is taken.
    pub fn number(mut self) -> Self {
        self.number = true;
        self
    }
    /// Against the right edge.
    pub fn end(mut self) -> Self {
        self.end = true;
        self
    }
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = Some(width);
        self
    }
    pub fn share(mut self, share: f32) -> Self {
        self.share = share;
        self
    }
}
/// One row: a value for each column, and the group it stands in.
#[derive(Clone, Debug, PartialEq)]
pub struct EditRow {
    pub id: SharedString,
    pub cells: Vec<SharedString>,
    pub group: SharedString,
}
impl EditRow {
    pub fn new(id: impl Into<SharedString>, cells: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        Self { id: id.into(), cells: cells.into_iter().map(Into::into).collect(), group: SharedString::default() }
    }
    pub fn group(mut self, group: impl Into<SharedString>) -> Self {
        self.group = group.into();
        self
    }
}
/// The rows in the order of the lanes. A row that changed lane gets its new group, and no row is left out.
fn arrange(rows: &[EditRow], lanes: &Lanes, groups: &[SharedString]) -> Vec<EditRow> {
    let mut out: Vec<EditRow> = vec![];
    for (l, lane) in lanes.iter().enumerate() {
        for id in lane {
            if let Some(row) = rows.iter().find(|r| r.id == *id) {
                let mut row = row.clone();
                if let Some(group) = groups.get(l) {
                    row.group = group.clone();
                }
                out.push(row);
            }
        }
    }
    out.extend(rows.iter().filter(|r| !lanes.iter().any(|l| l.contains(&r.id))).cloned());
    out
}
fn wrong(number: bool, text: &str) -> bool {
    number && !text.trim().parse::<f64>().is_ok_and(f64::is_finite)
}
struct Editing {
    row: SharedString,
    column: usize,
    field: Entity<InputState>,
    _events: Subscription,
}
type Change = Rc<dyn Fn(&Vec<EditRow>, &mut Window, &mut App)>;
/// A table to work in: a cell is changed where it stands (press it, Enter keeps it and Escape takes it back), rows are put
/// in order by their grip, and rows may stand in groups. You keep the rows.
#[derive(IntoElement)]
pub struct EditableTable {
    id: ElementId,
    label: SharedString,
    columns: Vec<EditColumn>,
    rows: Vec<EditRow>,
    groups: Vec<(SharedString, SharedString)>,
    fixed: bool,
    size: Option<usize>,
    on_change: Option<Change>,
}
impl EditableTable {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, rows: impl IntoIterator<Item = EditRow>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            columns: vec![],
            rows: rows.into_iter().collect(),
            groups: vec![],
            fixed: false,
            size: None,
            on_change: None,
        }
    }
    pub fn column(mut self, column: EditColumn) -> Self {
        self.columns.push(column);
        self
    }
    /// A group of rows and its title. A row goes to the group of that id.
    pub fn group(mut self, id: impl Into<SharedString>, title: impl Into<SharedString>) -> Self {
        self.groups.push((id.into(), title.into()));
        self
    }
    /// The rows stay where they are.
    pub fn fixed(mut self) -> Self {
        self.fixed = true;
        self
    }
    /// Rows on a page.
    pub fn size(mut self, size: usize) -> Self {
        self.size = Some(size.max(1));
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Vec<EditRow>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
fn place(column: &EditColumn, t: &Theme) -> Div {
    div()
        .flex()
        .items_center()
        .min_w_0()
        .px(t.metrics.pad_cell - px(7.))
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
impl RenderOnce for EditableTable {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let rows = Rc::new(self.rows);
        let groups: Rc<Vec<SharedString>> = Rc::new(self.groups.iter().map(|g| g.0.clone()).collect());
        // Rows of a group that is not named stand at the end, under "Other".
        let rest = !groups.is_empty() && rows.iter().any(|r| !groups.contains(&r.group));
        let mut titles: Vec<Option<SharedString>> = self.groups.iter().map(|g| Some(g.1.clone())).collect();
        let mut lanes: Lanes = groups
            .iter()
            .map(|g| rows.iter().filter(|r| r.group == *g).map(|r| r.id.clone()).collect())
            .collect();
        if groups.is_empty() {
            (titles, lanes) = (vec![None], vec![rows.iter().map(|r| r.id.clone()).collect()]);
        } else if rest {
            titles.push(Some("Other".into()));
            lanes.push(rows.iter().filter(|r| !groups.contains(&r.group)).map(|r| r.id.clone()).collect());
        }
        let limits = if rest { (0..lanes.len()).map(|l| (l + 1 == lanes.len()).then_some(0)).collect() } else { vec![] };
        let then = self.on_change;
        let reorder: Option<Reorder> = then.clone().filter(|_| !self.fixed).map(|then| -> Reorder {
            let (rows, groups) = (rows.clone(), groups.clone());
            Rc::new(move |next, window, cx| then(&arrange(&rows, next, &groups), window, cx))
        });
        let movable = reorder.is_some();
        let sort = Sort {
            part: self.id.clone(),
            held: Sort::held(&self.id, window, cx),
            names: Rc::new(rows.iter().map(|r| (r.id.clone(), r.cells.first().cloned().unwrap_or_default())).collect()),
            grid: None,
            limits: Rc::new(limits),
            lanes: Rc::new(lanes),
            then: reorder,
        };
        let editing = window.use_keyed_state((self.id.clone(), "editing"), cx, |_, _| None::<Editing>);
        let page = window.use_keyed_state((self.id.clone(), "page"), cx, |_, _| 1_usize);
        let order: Vec<SharedString> = sort.lanes.iter().flatten().cloned().collect();
        let total = order.len();
        let size = self.size.unwrap_or(total.max(1));
        let held = sort.held.read(cx).id.clone();
        if let Some((lane, i)) = held.and_then(|id| place_of(&sort.lanes, &id)) {
            let before: usize = sort.lanes[..lane].iter().map(Vec::len).sum();
            page.update(cx, |p, _| *p = (before + i) / size + 1);
        }
        let now = (*page.read(cx)).clamp(1, total.div_ceil(size).max(1));
        let shown = &order[page_rows(now, total, size)];
        // Keeps what is typed, once only: leaving the field after Enter or Escape must not keep it again.
        let close: Rc<dyn Fn(bool, &mut Window, &mut App)> = {
            let (editing, rows, then) = (editing.clone(), rows.clone(), then.clone());
            let numbers: Vec<bool> = self.columns.iter().map(|c| c.number).collect();
            Rc::new(move |keep, window, cx| {
                let Some(open) = editing.update(cx, |e, cx| {
                    cx.notify();
                    e.take()
                }) else {
                    return;
                };
                let text = open.field.read(cx).value();
                if !keep || wrong(numbers.get(open.column).copied().unwrap_or(false), &text) {
                    return;
                }
                let mut next = (*rows).clone();
                if let Some(row) = next.iter_mut().find(|r| r.id == open.row)
                    && let Some(cell) = row.cells.get_mut(open.column)
                    && *cell != text
                {
                    *cell = text;
                    if let Some(then) = &then {
                        then(&next, window, cx)
                    }
                }
            })
        };
        let line = || div().flex().items_center().w_full().px(s.box_x - px(7.)).border_b_1().border_color(c.border);
        let head = line()
            .h(m.h_row)
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(c.muted_foreground)
            .when(movable, |d| d.child(div().w(px(28.)).flex_none()))
            .children(self.columns.iter().map(|column| place(column, &t).child(div().px(px(7.)).child(column.head.clone()))));
        let editable = then.is_some();
        let mut body = vec![];
        let titled = sort.lanes.len();
        for lane in 0..titled {
            let ids = &sort.lanes[lane];
            let here: Vec<&SharedString> = ids.iter().filter(|id| shown.contains(id)).collect();
            if here.is_empty() && !(ids.is_empty() && now == 1) {
                continue;
            }
            let mut group = div().id((self.id.clone(), SharedString::from(format!("group-{lane}")))).flex().flex_col();
            if let Some(Some(title)) = titles.get(lane) {
                group = group.child(
                    div()
                        .flex()
                        .gap(px(4.))
                        .px(s.box_x)
                        .py(px(6.))
                        .bg(c.muted)
                        .border_b_1()
                        .border_color(c.border)
                        .text_size(m.fs_small)
                        .font_weight(FontWeight::SEMIBOLD)
                        .child(title.clone())
                        .child(div().font_weight(FontWeight::NORMAL).text_color(c.muted_foreground).child(format!("({})", ids.len()))),
                );
            }
            for id in here {
                let Some(row) = rows.iter().find(|r| r.id == *id) else { continue };
                let (_, i) = place_of(&sort.lanes, id).unwrap_or((lane, 0));
                let name = row.cells.first().cloned().unwrap_or_default();
                let grip = movable.then(|| div().w(px(28.)).flex_none().child(sort.grip(id, window, cx)));
                let cells: Vec<_> = self
                    .columns
                    .iter()
                    .enumerate()
                    .map(|(n, column)| {
                        let value = row.cells.get(n).cloned().unwrap_or_default();
                        let cell = place(column, &t);
                        let open = editing.read(cx).as_ref().filter(|e| e.row == row.id && e.column == n).map(|e| e.field.clone());
                        if let Some(field) = open {
                            let bad = wrong(column.number, &field.read(cx).value());
                            let close = close.clone();
                            return cell
                                .child(
                                    div()
                                        .id("editing")
                                        .flex()
                                        .items_center()
                                        .w_full()
                                        .h(px(30.))
                                        .px(px(6.))
                                        .rounded(s.r_item)
                                        .border_2()
                                        .border_color(if bad { c.destructive } else { c.ring })
                                        .bg(c.card)
                                        .capture_key_down(move |e, window, cx| {
                                            if e.keystroke.key == "escape" {
                                                cx.stop_propagation();
                                                close(false, window, cx)
                                            }
                                        })
                                        .child(gpui_base::Input::new(&field)),
                                )
                                .into_any_element();
                        }
                        let words = figures(div()).min_w_0().truncate().child(value.clone());
                        if !column.edit || !editable {
                            return cell.child(div().px(px(7.)).min_w_0().child(words)).into_any_element();
                        }
                        let (editing, close, id, start) = (editing.clone(), close.clone(), row.id.clone(), value.clone());
                        let label = format!("Edit {} of {name}: {value}", column.head);
                        let over = c.input;
                        let key: ElementId = (ElementId::from((self.id.clone(), id.clone())), n.to_string()).into();
                        let press: super::base::Then = Rc::new(move |window, cx| {
                            close(true, window, cx);
                            let field = cx.new(|cx| InputState::new(window, cx).default_value(start.clone()));
                            let keep = close.clone();
                            let events = window.subscribe(&field, cx, move |_, event: &InputEvent, window, cx| {
                                if matches!(event, InputEvent::PressEnter { .. } | InputEvent::Blur) {
                                    keep(true, window, cx)
                                }
                            });
                            field.read(cx).presentation().focus_handle().clone().focus(window, cx);
                            editing.update(cx, |e, cx| {
                                *e = Some(Editing { row: id.clone(), column: n, field, _events: events });
                                cx.notify();
                            });
                        });
                        let (button, ringed) = super::base::pressable(&key, label, false, Some(press), window, cx);
                        cell.child(
                            button
                                .w_full()
                                .min_h(px(30.))
                                .px(px(6.))
                                .rounded(s.r_item)
                                .border_1()
                                .border_color(if ringed { c.ring } else { gpui::transparent_black() })
                                .cursor_text()
                                .map(|d| if column.end { d.justify_end() } else { d.justify_start() })
                                .hover(move |d| d.border_color(over))
                                .child(words),
                        )
                        .into_any_element()
                    })
                    .collect();
                let one = line()
                    .id((self.id.clone(), id.clone()))
                    .role(Role::Row)
                    .min_h(m.h_row)
                    .bg(c.card)
                    .hover(|d| d.bg(c.accent))
                    .children(grip)
                    .children(cells);
                group = group.child(if movable { sort.item(one, id, lane, i, true) } else { one });
            }
            if ids.is_empty() {
                group = group.child(
                    line().h(m.h_row).px(s.box_x).text_size(m.fs_small).text_color(c.muted_foreground).child("No rows"),
                );
            }
            body.push(sort.lane(group, lane));
        }
        let pages = self.size.filter(|size| total > *size).map(|size| {
            let pages = Pagination::new((self.id.clone(), "pages"), now, total, size).on_page(move |to, _, cx| {
                page.update(cx, |p, cx| {
                    *p = to;
                    cx.notify();
                })
            });
            div().w_full().px(s.box_x).py(px(10.)).child(pages)
        });
        let said = sort.said(cx);
        div()
            .id(self.id)
            .role(Role::Table)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .w_full()
            .min_w_0()
            .text_size(m.fs_control)
            .child(head)
            .children(body)
            .children(pages)
            .child(said)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn a_moved_row_takes_the_group_it_lands_in() {
        let rows = [EditRow::new("a", ["1"]).group("x"), EditRow::new("b", ["2"]).group("y")];
        let next = arrange(&rows, &vec![vec![], vec!["a".into(), "b".into()]], &["x".into(), "y".into()]);
        assert_eq!(next.iter().map(|r| (r.id.as_ref(), r.group.as_ref())).collect::<Vec<_>>(), [("a", "y"), ("b", "y")]);
        assert_eq!(arrange(&rows, &vec![vec!["b".into()]], &[]).len(), 2, "nothing is lost");
        assert!(wrong(true, "1,5") && !wrong(true, " 2.5 ") && !wrong(false, "x"));
    }
}
