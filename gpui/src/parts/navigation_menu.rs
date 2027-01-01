use super::base::{Then, pressable};
use crate::float::{Open, Place, float, sheet};
use crate::skin::ring;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// A link with a picture and a line about it, in a panel of a [`NavigationMenu`].
pub struct NavCard {
    title: SharedString,
    text: SharedString,
    icon: Option<Icon>,
    then: Then,
}
impl NavCard {
    pub fn new(
        title: impl Into<SharedString>,
        text: impl Into<SharedString>,
        then: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        Self { title: title.into(), text: text.into(), icon: None, then: Rc::new(then) }
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
}
enum Entry {
    Panel(SharedString, Vec<NavCard>),
    Link(SharedString, bool, Then),
}
/// The first row of an app or a site, with a panel of links under a word.
#[derive(IntoElement)]
pub struct NavigationMenu {
    id: ElementId,
    entries: Vec<Entry>,
}
impl NavigationMenu {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), entries: vec![] }
    }
    /// A word that opens a panel of cards.
    pub fn panel(mut self, label: impl Into<SharedString>, cards: impl IntoIterator<Item = NavCard>) -> Self {
        self.entries.push(Entry::Panel(label.into(), cards.into_iter().collect()));
        self
    }
    /// A word that goes somewhere at once. `current` marks the page you are on.
    pub fn link(
        mut self,
        label: impl Into<SharedString>,
        current: bool,
        then: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        self.entries.push(Entry::Link(label.into(), current, Rc::new(then)));
        self
    }
}
impl RenderOnce for NavigationMenu {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let id = self.id;
        let word = |button: gpui_base::Button, ringed: bool| {
            let over = c.accent;
            button
                .relative()
                .flex_none()
                .gap(px(4.))
                .h(m.h_md)
                .px(px(12.))
                .rounded(s.r_control)
                .text_size(m.fs_control)
                .font_weight(FontWeight::SEMIBOLD)
                .hover(move |d| d.bg(over))
                .when(ringed, |d| d.child(ring(&t, s.r_control, px(-2.))))
        };
        let entries: Vec<_> = self
            .entries
            .into_iter()
            .map(|entry| match entry {
                Entry::Link(label, current, then) => {
                    let key: ElementId = (id.clone(), label.clone()).into();
                    let (button, ringed) = pressable(&key, label.clone(), false, Some(then), window, cx);
                    word(button, ringed).when(current, |d| d.text_color(c.link)).child(label).into_any_element()
                }
                Entry::Panel(label, cards) => {
                    let key: ElementId = (id.clone(), label.clone()).into();
                    let state = Open::of(&key, window, cx);
                    let open = state.read(cx).open;
                    let toggle = {
                        let state = state.clone();
                        Rc::new(move |window: &mut Window, cx: &mut App| state.update(cx, |s, cx| s.toggle(window, cx))) as Then
                    };
                    let (button, ringed) = pressable(&key, label.clone(), false, Some(toggle), window, cx);
                    let trigger = word(button, ringed)
                        .aria_expanded(open)
                        .when(open, |d| d.bg(c.accent))
                        .child(label.clone())
                        .child(Icon::ChevronDown.size(px(14.)).turned(if open { 0.5 } else { 0. }));
                    let (look, shut) = (t.clone(), state.clone());
                    float(key, &state, trigger, Place::Below, px(8.), &t, window, cx, move |window, cx| {
                        let t = look;
                        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
                        let two = cards.len() > 2;
                        let cards: Vec<_> = cards
                            .into_iter()
                            .enumerate()
                            .map(|(i, card)| {
                                let (shut, then) = (shut.clone(), card.then);
                                let go: Then = Rc::new(move |window, cx| {
                                    shut.update(cx, |s, cx| s.hide(window, cx));
                                    then(window, cx)
                                });
                                let (button, ringed) =
                                    pressable(&("card", i).into(), card.title.clone(), false, Some(go), window, cx);
                                let over = c.accent;
                                button
                                    .relative()
                                    .items_start()
                                    .gap(px(12.))
                                    .p(px(12.))
                                    .w(px(256.))
                                    .rounded(s.r_item)
                                    .hover(move |d| d.bg(over))
                                    .children(card.icon.map(|i| div().mt(px(2.)).child(i.size(px(20.)).colour(c.link))))
                                    .child(
                                        div()
                                            .flex()
                                            .flex_col()
                                            .flex_1()
                                            .min_w_0()
                                            .child(div().font_weight(FontWeight::SEMIBOLD).child(card.title))
                                            .child(
                                                div()
                                                    .text_size(m.fs_small)
                                                    .line_height(m.fs_small * 1.5)
                                                    .text_color(c.muted_foreground)
                                                    .child(card.text),
                                            ),
                                    )
                                    .when(ringed, |d| d.child(ring(&t, s.r_item, px(-2.))))
                            })
                            .collect();
                        sheet(&t)
                            .id("panel")
                            .flex()
                            .flex_wrap()
                            .w(px(if two { 522. } else { 266. }))
                            .p(px(4.))
                            .children(cards)
                    })
                    .into_any_element()
                }
            })
            .collect();
        div().id(id).role(Role::Navigation).flex().items_center().gap(px(4.)).children(entries)
    }
}
