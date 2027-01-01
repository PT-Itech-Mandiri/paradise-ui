use super::base::{Give, Then, field, pressable};
use super::menu::label;
use super::suggest::{Typed, keys, line, list, matches, under};
use crate::colour::mix;
use crate::feel::Feel;
use crate::skin::ring;
use crate::{Choice, Icon, InputState, Spinner, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Entity, FontWeight, Role, SharedString, Window, div, px};
use gpui_base::ElementExt as _;
use gpui_base::input::InputAccessibility;
use std::rc::Rc;

/// A list you can type in. The words are in an [`InputState`]; what is chosen you keep yourself.
///
/// ```ignore
/// Combobox::new("carrier", &words, "Carrier").chosen([self.carrier.clone()]).choice(Choice::new("north", "Northwind Road"))
/// ```
#[derive(IntoElement)]
pub struct Combobox {
    id: ElementId,
    state: Entity<InputState>,
    label: SharedString,
    choices: Vec<Choice>,
    chosen: Vec<SharedString>,
    many: bool,
    loading: bool,
    empty: SharedString,
    on_change: Option<Give<Vec<SharedString>>>,
}
impl Combobox {
    pub fn new(id: impl Into<ElementId>, state: &Entity<InputState>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            state: state.clone(),
            label: label.into(),
            choices: vec![],
            chosen: vec![],
            many: false,
            loading: false,
            empty: "Nothing found".into(),
            on_change: None,
        }
    }
    pub fn choice(mut self, choice: Choice) -> Self {
        self.choices.push(choice);
        self
    }
    pub fn chosen(mut self, values: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.chosen = values.into_iter().map(Into::into).collect();
        self
    }
    /// Several at once. What is chosen stands as chips in the field.
    pub fn many(mut self) -> Self {
        self.many = true;
        self
    }
    /// The choices are on their way from a server.
    pub fn loading(mut self, loading: bool) -> Self {
        self.loading = loading;
        self
    }
    /// The words for when no line matches.
    pub fn empty(mut self, words: impl Into<SharedString>) -> Self {
        self.empty = words.into();
        self
    }
    /// The values that are chosen now: one at most unless [`Combobox::many`], and none after clearing.
    pub fn on_change(mut self, then: impl Fn(&Vec<SharedString>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Combobox {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let id = self.id;
        let label_words = self.label.clone();
        let focus = self.state.update(cx, |state, _| {
            state.set_accessibility(InputAccessibility::new(Some(Role::ComboBox)).with_label(Some(label_words)));
            state.presentation().focus_handle().clone()
        });
        let typed = Typed::of(&id, &self.state, window, cx);
        let words = self.state.read(cx).value().to_string();
        let many = self.many;
        let name_of = {
            let all: Vec<(SharedString, SharedString)> =
                self.choices.iter().map(|one| (one.value.clone(), one.label.clone())).collect();
            move |value: &SharedString| all.iter().find(|one| one.0 == *value).map(|one| one.1.clone())
        };
        // With one choice its name stands in the field, and then the list shows all, not only that one.
        let picked = self.chosen.first().and_then(&name_of);
        let search = if !many && picked.as_ref().is_some_and(|p| p.as_ref() == words) { "" } else { &words };
        let shown: Vec<Choice> = self.choices.iter().filter(|one| matches(&one.label, search)).cloned().collect();
        let (chosen, on_change) = (self.chosen.clone(), self.on_change.clone());
        let take: Give<usize> = {
            let (shown, typed, state, chosen) = (shown.clone(), typed.clone(), self.state.clone(), chosen.clone());
            let on_change = on_change.clone();
            Rc::new(move |i, window, cx| {
                let Some(one) = shown.get(*i).filter(|one| !one.disabled) else { return };
                let mut next = if many { chosen.clone() } else { vec![] };
                if !many || !chosen.contains(&one.value) {
                    next.push(one.value.clone());
                } else {
                    next.retain(|v| *v != one.value);
                }
                let text = if many { SharedString::default() } else { one.label.clone() };
                state.update(cx, |s, cx| s.set_value(text.clone(), window, cx));
                typed.update(cx, |t, cx| {
                    t.words = text.to_string();
                    t.set(many, cx);
                });
                if let Some(then) = &on_change {
                    then(&next, window, cx)
                }
            })
        };
        let feel = Feel::of(&id, true, &t, window, cx);
        let open = typed.read(cx).open;
        let at = typed.read(cx).at.min(shown.len().saturating_sub(1));
        let small = |name: &'static str, words: &'static str, icon: Icon, then: Then, window: &mut Window, cx: &mut App| {
            let (button, ringed) = pressable(&(id.clone(), name).into(), words, false, Some(then), window, cx);
            let (over, ink) = (c.accent, c.foreground);
            button
                .relative()
                .flex_none()
                .justify_center()
                .size(m.h_sm * 0.85)
                .rounded(s.r_item)
                .text_color(c.muted_foreground)
                .hover(move |d| d.bg(over).text_color(ink))
                .child(icon.size(px(18.)))
                .when(ringed, |d| d.child(ring(&t, s.r_item, px(0.))))
        };
        let clearable = !words.is_empty() || (!many && !chosen.is_empty());
        let clear = clearable.then(|| {
            let (state, typed, on_change) = (self.state.clone(), typed.clone(), on_change.clone());
            let then: Then = Rc::new(move |window, cx| {
                state.update(cx, |s, cx| s.set_value("", window, cx));
                typed.update(cx, |t, cx| {
                    t.words.clear();
                    t.set(false, cx);
                });
                if !many && let Some(then) = &on_change {
                    then(&vec![], window, cx)
                }
            });
            small("clear", "Clear", Icon::X, then, window, cx)
        });
        let toggle = {
            let (typed, focus) = (typed.clone(), focus.clone());
            let then: Then = Rc::new(move |window, cx| {
                focus.focus(window, cx);
                typed.update(cx, |t, cx| {
                    let to = !t.open;
                    t.set(to, cx)
                });
            });
            small("open", "Open the list", Icon::Selector, then, window, cx)
        };
        let chips: Vec<AnyElement> = if many {
            chosen
                .iter()
                .filter_map(|value| {
                    let words = name_of(value)?;
                    let key: ElementId = (id.clone(), value.clone()).into();
                    let (on_change, mut next, value) = (on_change.clone(), chosen.clone(), value.clone());
                    next.retain(|v| *v != value);
                    let remove: Then = Rc::new(move |window, cx| {
                        if let Some(then) = &on_change {
                            then(&next, window, cx)
                        }
                    });
                    let (button, ringed) = pressable(&key, format!("Remove {words}"), false, Some(remove), window, cx);
                    Some(
                        div()
                            .flex()
                            .flex_none()
                            .items_center()
                            .gap(px(4.))
                            .min_h(m.h_sm * 0.85)
                            .pl(px(10.))
                            .pr(px(4.))
                            .rounded(s.r_tag.min(px(12.)))
                            .bg(c.muted)
                            .text_size(m.fs_small)
                            .font_weight(FontWeight::SEMIBOLD)
                            .child(words)
                            .child(
                                button
                                    .relative()
                                    .justify_center()
                                    .size(px(18.))
                                    .rounded_full()
                                    .child(Icon::X.size(px(13.)))
                                    .when(ringed, |d| d.child(ring(&t, px(9.), px(0.)))),
                            )
                            .into_any_element(),
                    )
                })
                .collect()
        } else {
            vec![]
        };
        let measure = typed.clone();
        let line_colour = mix(c.input, c.foreground.opacity(0.7), feel.hover);
        let popup = open.then(|| {
            let rows: Vec<AnyElement> = shown
                .iter()
                .enumerate()
                .map(|(i, one)| {
                    let take = take.clone();
                    let is = chosen.contains(&one.value);
                    line(&typed, i, at == i, &t)
                        .role(Role::ListBoxOption)
                        .aria_label(one.label.clone())
                        .aria_selected(is)
                        .pr(px(36.))
                        .when(one.disabled, |d| d.opacity(0.45))
                        .on_click(move |_, window, cx| take(&i, window, cx))
                        .children(one.icon.clone().map(|i| i.colour(c.muted_foreground)))
                        .child(div().flex_1().min_w_0().truncate().child(one.label.clone()))
                        .children(one.note.clone().map(|note| {
                            div().flex_none().text_size(m.fs_small).text_color(c.muted_foreground).child(note)
                        }))
                        .when(is, |d| d.child(div().absolute().right(px(10.)).child(Icon::Check.colour(c.link))))
                        .into_any_element()
                })
                .collect();
            let quiet = |words: SharedString| {
                div().flex().items_center().gap(px(8.)).px(px(10.)).py(px(8.)).text_color(c.muted_foreground).child(words)
            };
            let sheet = list(&typed, &t, cx).role(Role::ListBox);
            let sheet = if self.loading {
                sheet.child(quiet("Searching…".into()).child(Spinner::new((id.clone(), "wait")).label("")))
            } else if rows.is_empty() {
                sheet.child(quiet(self.empty.clone()))
            } else {
                sheet.children(rows)
            };
            under(&typed, sheet, cx)
        });
        let input = div().flex_1().min_w(px(64.)).child(gpui_base::Input::new(&self.state));
        let box_ = field(&t, line_colour, c.card)
            .id(id.clone())
            .gap(px(6.))
            .pr(px(6.))
            .map(|d| {
                if many {
                    d.flex_wrap().h_auto().min_h(m.h_md).py(px(4.)).pl(m.pad_field * 0.6).children(chips).child(input)
                } else {
                    d.pl(m.pad_field).child(input).children(clear)
                }
            })
            .child(toggle)
            .on_prepaint(move |b, _, cx| measure.update(cx, |t, _| t.field = b))
            .when(focus.is_focused(window), |d| d.child(ring(&t, s.r_field, px(2.))));
        let keys = keys(&typed, shown.len(), take);
        // A press in the field shows what there is to choose, as on the web.
        let show = typed.clone();
        let box_ = box_.on_mouse_down(gpui::MouseButton::Left, move |_, _, cx| show.update(cx, |t, cx| t.set(true, cx)));
        div().w_full().capture_key_down(keys).child(feel.wire(box_)).children(popup)
    }
}
/// Free text with help: what is typed counts, the list only suggests.
#[derive(IntoElement)]
pub struct Autocomplete {
    id: ElementId,
    state: Entity<InputState>,
    label: SharedString,
    icon: Option<Icon>,
    suggestions: Vec<SharedString>,
    heading: Option<SharedString>,
}
impl Autocomplete {
    pub fn new(id: impl Into<ElementId>, state: &Entity<InputState>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), state: state.clone(), label: label.into(), icon: None, suggestions: vec![], heading: None }
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    pub fn suggestions(mut self, all: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.suggestions = all.into_iter().map(Into::into).collect();
        self
    }
    /// A name over the suggestions, such as "Used before".
    pub fn heading(mut self, words: impl Into<SharedString>) -> Self {
        self.heading = Some(words.into());
        self
    }
}
impl RenderOnce for Autocomplete {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let id = self.id;
        let words_of = self.label.clone();
        let focus = self.state.update(cx, |state, _| {
            state.set_accessibility(InputAccessibility::new(Some(Role::ComboBox)).with_label(Some(words_of)));
            state.presentation().focus_handle().clone()
        });
        let typed = Typed::of(&id, &self.state, window, cx);
        let words = self.state.read(cx).value().to_string();
        let shown: Vec<SharedString> = self
            .suggestions
            .into_iter()
            .filter(|one| matches(one, &words) && one.as_ref() != words)
            .collect();
        let take: Give<usize> = {
            let (shown, typed, state) = (shown.clone(), typed.clone(), self.state.clone());
            Rc::new(move |i, window, cx| {
                let Some(one) = shown.get(*i) else { return };
                state.update(cx, |s, cx| s.set_value(one.clone(), window, cx));
                typed.update(cx, |t, cx| {
                    t.words = one.to_string();
                    t.set(false, cx);
                });
            })
        };
        let feel = Feel::of(&id, true, &t, window, cx);
        let at = typed.read(cx).at.min(shown.len().saturating_sub(1));
        let popup = (typed.read(cx).open && !shown.is_empty()).then(|| {
            let sheet = list(&typed, &t, cx)
                .role(Role::ListBox)
                .children(self.heading.clone().map(|h| label(h, &t)))
                .children(shown.iter().enumerate().map(|(i, one)| {
                    let take = take.clone();
                    line(&typed, i, at == i, &t)
                        .role(Role::ListBoxOption)
                        .aria_label(one.clone())
                        .on_click(move |_, window, cx| take(&i, window, cx))
                        .child(div().truncate().child(one.clone()))
                }));
            under(&typed, sheet, cx)
        });
        let clear = (!words.is_empty()).then(|| {
            let (state, typed) = (self.state.clone(), typed.clone());
            let then: Then = Rc::new(move |window, cx| {
                state.update(cx, |s, cx| s.set_value("", window, cx));
                typed.update(cx, |t, cx| {
                    t.words.clear();
                    t.set(false, cx);
                });
            });
            let (button, ringed) = pressable(&(id.clone(), "clear").into(), "Clear", false, Some(then), window, cx);
            button
                .relative()
                .flex_none()
                .justify_center()
                .size(m.h_sm * 0.85)
                .rounded(s.r_item)
                .text_color(c.muted_foreground)
                .child(Icon::X.size(px(18.)))
                .when(ringed, |d| d.child(ring(&t, s.r_item, px(0.))))
        });
        let measure = typed.clone();
        let box_ = field(&t, mix(c.input, c.foreground.opacity(0.7), feel.hover), c.card)
            .id(id.clone())
            .gap(px(8.))
            .pl(m.pad_field)
            .pr(px(6.))
            .children(self.icon.map(|i| i.colour(c.muted_foreground)))
            .child(div().flex_1().min_w_0().child(gpui_base::Input::new(&self.state)))
            .children(clear)
            .on_prepaint(move |b, _, cx| measure.update(cx, |t, _| t.field = b))
            .when(focus.is_focused(window), |d| d.child(ring(&t, s.r_field, px(2.))));
        let keys = keys(&typed, shown.len(), take);
        div().w_full().capture_key_down(keys).child(feel.wire(box_)).children(popup)
    }
}
