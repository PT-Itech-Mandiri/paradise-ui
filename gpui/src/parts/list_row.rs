use super::base::{Give, Then, pressable, ring_inside};
use crate::{Checkbox, Icon, Switch, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::rc::Rc;

enum Control {
    Switch(bool, Give<bool>),
    Checkbox(bool, Give<bool>),
}
/// One line of [`Rows`]. With [`ListRow::on_click`] it leads somewhere, with a switch or a box the whole line turns it.
#[derive(IntoElement)]
pub struct ListRow {
    id: ElementId,
    title: SharedString,
    text: Option<SharedString>,
    leading: Option<AnyElement>,
    trailing: Option<AnyElement>,
    control: Option<Control>,
    chevron: Option<bool>,
    disabled: bool,
    on_click: Option<Then>,
}
impl ListRow {
    pub fn new(id: impl Into<ElementId>, title: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            title: title.into(),
            text: None,
            leading: None,
            trailing: None,
            control: None,
            chevron: None,
            disabled: false,
            on_click: None,
        }
    }
    /// A few words under the title.
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    /// An icon, an avatar or a picture in front.
    pub fn leading(mut self, one: impl IntoElement) -> Self {
        self.leading = Some(one.into_any_element());
        self
    }
    /// A few words, a badge or a number at the end.
    pub fn trailing(mut self, one: impl IntoElement) -> Self {
        self.trailing = Some(one.into_any_element());
        self
    }
    /// A [`Switch`] at the end. A press anywhere on the line turns it.
    pub fn switch(mut self, on: bool, then: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.control = Some(Control::Switch(on, Rc::new(then)));
        self
    }
    /// A [`Checkbox`] at the end, turned by the whole line as well.
    pub fn checkbox(mut self, on: bool, then: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.control = Some(Control::Checkbox(on, Rc::new(then)));
        self
    }
    /// The arrow at the end. A line that leads somewhere has it by itself.
    pub fn chevron(mut self, shown: bool) -> Self {
        self.chevron = Some(shown);
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_click(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_click = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for ListRow {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let leads = self.on_click.is_some();
        let chevron = self.chevron.unwrap_or(leads);
        let words = div()
            .flex()
            .flex_col()
            .flex_1()
            .min_w_0()
            .child(
                div()
                    .text_size(m.fs_control + px(1.))
                    .line_height((m.fs_control + px(1.)) * 1.375)
                    .font_weight(FontWeight::SEMIBOLD)
                    .child(self.title.clone()),
            )
            .children(self.text.map(|text| div().text_size(m.fs_small).text_color(c.muted_foreground).child(text)));
        let front = self.leading.map(|one| div().flex().flex_none().text_color(c.muted_foreground).child(one));
        let back = self
            .trailing
            .map(|one| div().flex_none().text_size(m.fs_small).text_color(c.muted_foreground).child(one));
        let control = self.control.map(|control| {
            let id: ElementId = (self.id.clone(), "control").into();
            match control {
                Control::Switch(on, then) => {
                    let also = then.clone();
                    let one = Switch::new(id, self.title.clone())
                        .hide_label()
                        .on(on)
                        .disabled(self.disabled)
                        .on_change(move |on, window, cx| also(on, window, cx));
                    (one.into_any_element(), on, then)
                }
                Control::Checkbox(on, then) => {
                    let also = then.clone();
                    let one = Checkbox::new(id, self.title.clone())
                        .hide_label()
                        .on(on)
                        .disabled(self.disabled)
                        .on_change(move |on, window, cx| also(on, window, cx));
                    (one.into_any_element(), on, then)
                }
            }
        });
        let body = |d: gpui::Div| {
            d.flex()
                .w_full()
                .min_w_0()
                .items_center()
                .gap(px(12.))
                .min_h(m.h_row)
                .px(m.pad_box)
                .py((m.pad_cell * 0.6).max(px(6.)))
                .children(front)
                .child(words)
                .children(back)
        };
        if let Some((control, on, then)) = control {
            let off = self.disabled;
            return body(div())
                .id((self.id.clone(), "line"))
                .when(off, |d| d.opacity(0.5))
                .when(!off, |d| {
                    // The control stops its own press, so one press is one turn.
                    d.cursor_pointer().on_click(move |_, window, cx| then(&!on, window, cx))
                })
                .child(div().occlude().flex_none().child(control))
                .into_any_element();
        }
        let arrow = chevron.then(|| Icon::ChevronRight.size(px(18.)).colour(c.muted_foreground));
        if !leads {
            return body(div()).when(self.disabled, |d| d.opacity(0.5)).children(arrow).into_any_element();
        }
        let (button, ringed) = pressable(&self.id, self.title, self.disabled, self.on_click, window, cx);
        let over = c.accent;
        button
            .relative()
            .w_full()
            .when(self.disabled, |d| d.opacity(0.5))
            .when(!self.disabled, |d| d.hover(move |d| d.bg(over)))
            .child(body(div()).children(arrow))
            .when(ringed, |d| d.child(ring_inside(&t, s.r_item)))
            .into_any_element()
    }
}
/// Rows with a line between them. Put it in a [`crate::Card`], or straight on the page. For thousands of plain lines
/// there is [`crate::List`].
#[derive(IntoElement)]
pub struct Rows {
    id: ElementId,
    label: SharedString,
    rows: Vec<AnyElement>,
}
impl Rows {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), rows: vec![] }
    }
}
impl ParentElement for Rows {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.rows.extend(more);
    }
}
impl RenderOnce for Rows {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let line = t.colours.border;
        div()
            .id(self.id)
            .role(Role::List)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .w_full()
            .min_w_0()
            .children(self.rows.into_iter().enumerate().map(|(i, row)| {
                div().w_full().when(i > 0, |d| d.border_t_1().border_color(line)).child(row)
            }))
    }
}
