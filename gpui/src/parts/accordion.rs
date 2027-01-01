use super::base::{Give, Then, pressable, ring_inside, room};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use gpui_base::transition;
use std::rc::Rc;

/// One of the parts of an [`Accordion`]: its name and what stands under it.
pub struct AccordionItem {
    value: SharedString,
    title: SharedString,
    icon: Option<Icon>,
    disabled: bool,
    content: Vec<AnyElement>,
}
impl AccordionItem {
    pub fn new(value: impl Into<SharedString>, title: impl Into<SharedString>) -> Self {
        Self { value: value.into(), title: title.into(), icon: None, disabled: false, content: vec![] }
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}
impl ParentElement for AccordionItem {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.content.extend(more);
    }
}
/// Parts of a page that open and close under their names. You keep which ones are open: `on_change` says what they should be.
#[derive(IntoElement)]
pub struct Accordion {
    id: ElementId,
    open: Vec<SharedString>,
    items: Vec<AccordionItem>,
    many: bool,
    on_change: Option<Give<Vec<SharedString>>>,
}
impl Accordion {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), open: vec![], items: vec![], many: false, on_change: None }
    }
    /// The ones that are open, by their values.
    pub fn open(mut self, open: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.open = open.into_iter().map(Into::into).collect();
        self
    }
    /// Several may be open at once. Without it opening one closes the others.
    pub fn many(mut self) -> Self {
        self.many = true;
        self
    }
    pub fn item(mut self, item: AccordionItem) -> Self {
        self.items.push(item);
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Vec<SharedString>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Accordion {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let count = self.items.len();
        let (open, many, on_change) = (self.open, self.many, self.on_change);
        let rows: Vec<_> = self
            .items
            .into_iter()
            .enumerate()
            .map(|(i, item)| {
                let id: ElementId = (self.id.clone(), item.value.clone()).into();
                let is = open.contains(&item.value);
                let then = on_change.clone().map(|then| {
                    let mut next = if many { open.clone() } else { open.iter().filter(|v| **v == item.value).cloned().collect() };
                    match next.iter().position(|v| *v == item.value) {
                        Some(at) => drop(next.remove(at)),
                        None => next.push(item.value.clone()),
                    }
                    Rc::new(move |window: &mut Window, cx: &mut App| then(&next, window, cx)) as Then
                });
                let turn = transition((id.clone(), "turn"), if is { 0.5_f32 } else { 0. }, t.glide(), window, cx);
                let (button, ringed) = pressable(&id, item.title.clone(), item.disabled, then, window, cx);
                let over = c.link;
                let head = button
                    .relative()
                    .gap(px(12.))
                    .w_full()
                    .min_h(m.h_row)
                    .px(px(4.))
                    .py(px(8.))
                    .text_size(m.fs_control)
                    .font_weight(FontWeight::SEMIBOLD)
                    .when(item.disabled, |d| d.opacity(0.5))
                    .when(!item.disabled, |d| d.hover(move |d| d.text_color(over)))
                    .aria_expanded(is)
                    .children(item.icon.map(|i| i.size(px(18.))))
                    .child(div().flex_1().min_w_0().child(item.title))
                    .child(Icon::ChevronDown.colour(c.muted_foreground).turned(turn))
                    .when(ringed, |d| d.child(ring_inside(&t, t.shape.r_item)));
                let content = item.content;
                let (quiet, letters) = (c.muted_foreground, m.fs_control);
                let body = room(&id, is, &t, window, cx, move |_, _| {
                    div()
                        .px(px(4.))
                        .pt(px(2.))
                        .pb(px(16.))
                        .line_height(letters * 1.625)
                        .text_color(quiet)
                        .children(content)
                });
                div()
                    .flex()
                    .flex_col()
                    .when(i + 1 < count, |d| d.border_b_1().border_color(c.border))
                    .child(head)
                    .children(body)
            })
            .collect();
        div().id(self.id).role(Role::Group).flex().flex_col().w_full().border_t_1().border_b_1().border_color(c.border).children(rows)
    }
}
