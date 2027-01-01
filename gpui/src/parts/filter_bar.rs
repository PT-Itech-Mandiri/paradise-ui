use super::base::Then;
use crate::{Button, ButtonSize, ButtonVariant, Icon, Menu, MenuItem, Tag, TagList};
use gpui::prelude::*;
use gpui::{App, ElementId, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// What narrows a list, in one line: the filters that are on, a button with what can still be added, and one that takes them
/// all away. You hold which filters there are.
#[derive(IntoElement)]
pub struct FilterBar {
    id: ElementId,
    label: SharedString,
    chips: Vec<(SharedString, SharedString, Then)>,
    add_label: SharedString,
    add: Vec<MenuItem>,
    clear: Option<Then>,
}
impl FilterBar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            label: "Filters".into(),
            chips: vec![],
            add_label: "Add filter".into(),
            add: vec![],
            clear: None,
        }
    }
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
    /// One filter that is on: what it looks at, what it wants, and what takes it away.
    pub fn chip(
        mut self,
        name: impl Into<SharedString>,
        value: impl Into<SharedString>,
        remove: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        self.chips.push((name.into(), value.into(), Rc::new(remove)));
        self
    }
    pub fn add_label(mut self, label: impl Into<SharedString>) -> Self {
        self.add_label = label.into();
        self
    }
    /// One line of the menu of what can still be filtered. With none, there is no button.
    pub fn offer(mut self, item: MenuItem) -> Self {
        self.add.push(item);
        self
    }
    /// Shows "Clear all" while there are filters.
    pub fn on_clear(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.clear = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for FilterBar {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let some = !self.chips.is_empty();
        let chips = some.then(|| {
            let mut list = TagList::new();
            for (name, value, remove) in self.chips {
                let words = format!("{name}: {value}");
                let tag = Tag::new((self.id.clone(), SharedString::from(words.clone())), words)
                    .on_remove(move |window, cx| remove(window, cx));
                list = list.child(tag);
            }
            list
        });
        let add = (!self.add.is_empty()).then(|| {
            let button = Button::new((self.id.clone(), "add"), self.add_label)
                .variant(ButtonVariant::Outline)
                .size(ButtonSize::Small)
                .icon(Icon::Plus);
            let mut menu = Menu::new((self.id.clone(), "menu"), button);
            for item in self.add {
                menu = menu.item(item);
            }
            menu
        });
        let clear = self.clear.filter(|_| some).map(|then| {
            Button::new((self.id.clone(), "clear"), "Clear all")
                .variant(ButtonVariant::Ghost)
                .size(ButtonSize::Small)
                .on_click(move |_, window, cx| then(window, cx))
        });
        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label)
            .flex()
            .flex_wrap()
            .items_center()
            .gap(px(8.))
            .w_full()
            .min_w_0()
            .children(chips)
            .children(add)
            .children(clear)
    }
}
