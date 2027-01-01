use super::base::Give;
use crate::{Checkbox, SortItem, SortableList};
use gpui::prelude::*;
use gpui::{App, ElementId, SharedString, Window, div};
use std::rc::Rc;

/// One column of a table, for a [`ColumnChooser`].
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct ChooserColumn {
    pub id: SharedString,
    pub label: SharedString,
    pub hidden: bool,
    /// Always shown. It can still be moved.
    pub locked: bool,
}
impl ChooserColumn {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), hidden: false, locked: false }
    }
    pub fn hidden(mut self) -> Self {
        self.hidden = true;
        self
    }
    pub fn locked(mut self) -> Self {
        self.locked = true;
        self
    }
}
/// The columns in another order. Those that are not named keep their places at the end.
fn ordered(columns: &[ChooserColumn], order: &[SharedString]) -> Vec<ChooserColumn> {
    let mut all = columns.to_vec();
    all.sort_by_key(|c| order.iter().position(|id| *id == c.id).unwrap_or(order.len()));
    all
}
/// Which columns a table shows, and in what order: tick to show, drag or take the grip to move. The last one that is shown
/// cannot be hidden. It is only the list, so it stands in a popover, a drawer or a page. You keep the columns.
#[derive(IntoElement)]
pub struct ColumnChooser {
    id: ElementId,
    label: SharedString,
    columns: Vec<ChooserColumn>,
    on_change: Option<Give<Vec<ChooserColumn>>>,
}
impl ColumnChooser {
    pub fn new(id: impl Into<ElementId>, columns: impl IntoIterator<Item = ChooserColumn>) -> Self {
        Self { id: id.into(), label: "Columns".into(), columns: columns.into_iter().collect(), on_change: None }
    }
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Vec<ChooserColumn>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for ColumnChooser {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let shown = self.columns.iter().filter(|c| !c.hidden).count();
        let columns = Rc::new(self.columns);
        let then = self.on_change;
        let mut list = SortableList::new(self.id.clone(), self.label);
        for column in columns.iter() {
            let (all, then, id) = (columns.clone(), then.clone(), column.id.clone());
            let tick = Checkbox::new((self.id.clone(), column.id.clone()), column.label.clone())
                .on(column.locked || !column.hidden)
                .disabled(then.is_none() || column.locked || (shown == 1 && !column.hidden))
                .on_change(move |on, window, cx| {
                    let mut next = (*all).clone();
                    if let Some(one) = next.iter_mut().find(|one| one.id == id) {
                        one.hidden = !on;
                    }
                    if let Some(then) = &then {
                        then(&next, window, cx)
                    }
                });
            list = list.item(SortItem::new(column.id.clone(), column.label.clone()).child(div().flex().child(tick)));
        }
        if let Some(then) = then {
            list = list.on_change(move |order, window, cx| then(&ordered(&columns, order), window, cx));
        }
        list
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn the_columns_follow_the_order() {
        let all = [ChooserColumn::new("a", "A"), ChooserColumn::new("b", "B").hidden()];
        let next = ordered(&all, &["b".into(), "a".into()]);
        assert_eq!((next[0].id.as_ref(), next[0].hidden, next[1].id.as_ref()), ("b", true, "a"));
    }
}
