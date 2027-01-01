use super::menu::{keys, row, step};
use crate::colour::mix;
use crate::feel::Feel;
use crate::float::{Open, Place, float, sheet};
use crate::skin::{Skin as _, inside, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Role, ScrollHandle, SharedString, Window, div, px};
use std::rc::Rc;

/// One of the choices of a [`Select`].
#[derive(Clone)]
pub struct Choice {
    pub(super) value: SharedString,
    pub(super) label: SharedString,
    pub(super) note: Option<SharedString>,
    pub(super) icon: Option<Icon>,
    pub(super) disabled: bool,
}
impl Choice {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self { value: value.into(), label: label.into(), note: None, icon: None, disabled: false }
    }
    /// Quiet words at the end of the line.
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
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
type Then = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;

/// One of a list that opens under the field. You keep the value: `on_change` says what it should become.
#[derive(IntoElement)]
pub struct Select {
    id: ElementId,
    label: SharedString,
    chosen: Option<SharedString>,
    choices: Vec<Choice>,
    placeholder: SharedString,
    icon: Option<Icon>,
    small: bool,
    disabled: bool,
    invalid: bool,
    on_change: Option<Then>,
}
impl Select {
    /// `label` says what is chosen here. It is read aloud and not shown.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            chosen: None,
            choices: vec![],
            placeholder: "Choose".into(),
            icon: None,
            small: false,
            disabled: false,
            invalid: false,
            on_change: None,
        }
    }
    pub fn chosen(mut self, value: impl Into<SharedString>) -> Self {
        self.chosen = Some(value.into());
        self
    }
    pub fn choice(mut self, choice: Choice) -> Self {
        self.choices.push(choice);
        self
    }
    /// The words while nothing is chosen.
    pub fn placeholder(mut self, words: impl Into<SharedString>) -> Self {
        self.placeholder = words.into();
        self
    }
    /// A picture before the words.
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    /// As high as a small button.
    pub fn small(mut self) -> Self {
        self.small = true;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn invalid(mut self, invalid: bool) -> Self {
        self.invalid = invalid;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Select {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let state = Open::of(&self.id, window, cx);
        let scroll = window.use_keyed_state((self.id.clone(), "scroll"), cx, |_, _| ScrollHandle::new()).read(cx).clone();
        let feel = Feel::of(&self.id, !self.disabled, &t, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let (open, inner) = {
            let o = state.read(cx);
            (o.open, o.focus.clone())
        };
        let at = self.choices.iter().position(|one| Some(&one.value) == self.chosen.as_ref());
        let chosen = at.map(|i| self.choices[i].label.clone());
        let line = if self.invalid { c.destructive } else { mix(c.input, c.foreground.opacity(0.7), feel.hover) };
        let letters = if self.small { m.fs_small } else { m.fs_control };
        let field = div()
            .relative()
            .flex()
            .items_center()
            .gap(px(8.))
            .w_full()
            .h(if self.small { m.h_sm } else { m.h_md })
            .px(m.pad_field)
            .rounded(s.r_field)
            .lines(&s.bw_field, line)
            .bg(s.pick)
            .shadow(inside(&s.sh_pick, s.bw_field.top))
            .text_size(letters)
            .line_height(letters * 1.43)
            .children(self.icon.clone().map(|i| i.colour(c.muted_foreground)))
            .child(
                div()
                    .flex_1()
                    .min_w_0()
                    .truncate()
                    .when(chosen.is_none(), |d| d.text_color(c.muted_foreground))
                    .child(chosen.clone().unwrap_or(self.placeholder.clone())),
            )
            .child(div().flex_none().mr(px(-2.)).child(Icon::Selector.colour(c.muted_foreground)))
            // As the text field, it shows its ring for the mouse too.
            .when(focus.is_focused(window), |d| d.child(ring(&t, s.r_field, px(2.))));

        let items: Rc<Vec<(SharedString, bool)>> =
            Rc::new(self.choices.iter().map(|one| (one.label.clone(), !one.disabled)).collect());
        let (choices, then) = (self.choices, self.on_change);
        let (look, here, first) = (t.clone(), state.clone(), items.clone());
        let list = float(
            (self.id.clone(), "list").into(),
            &state,
            field,
            Place::Below,
            px(6.),
            &t,
            window,
            cx,
            move |_, cx| {
                let (t, state) = (look, here);
                let wide = state.read(cx).trigger().size.width;
                let now = state.read(cx).at;
                if let Some(now) = now {
                    scroll.scroll_to_item(now);
                }
                let values: Vec<_> = choices.iter().map(|one| one.value.clone()).collect();
                let (shut, items) = (state.clone(), first);
                let allowed = items.clone();
                let choose = Rc::new(move |i: usize, window: &mut Window, cx: &mut App| {
                    if !allowed.get(i).is_some_and(|one| one.1) {
                        return;
                    }
                    shut.update(cx, |s, cx| s.hide(window, cx));
                    if let Some(then) = &then {
                        then(&values[i], window, cx)
                    }
                });
                let count = choices.len();
                let rows: Vec<AnyElement> = choices
                    .into_iter()
                    .enumerate()
                    .map(|(i, one)| {
                        let (c, choose) = (&t.colours, choose.clone());
                        row(i, now == Some(i), one.disabled, c.accent, &state, &t)
                            .role(Role::ListBoxOption)
                            .aria_label(one.label.clone())
                            .aria_selected(at == Some(i))
                            .aria_position_in_set(i)
                            .aria_size_of_set(count)
                            .pr(px(36.))
                            .on_click(move |_, window, cx| choose(i, window, cx))
                            .children(one.icon.map(|i| i.colour(c.muted_foreground)))
                            .child(div().flex_1().min_w_0().truncate().child(one.label))
                            .children(one.note.map(|note| {
                                div().flex_none().text_size(t.metrics.fs_small).text_color(c.muted_foreground).child(note)
                            }))
                            .when(at == Some(i), |d| {
                                d.child(div().absolute().right(px(10.)).child(Icon::Check.colour(c.link)))
                            })
                            .into_any_element()
                    })
                    .collect();
                let list = sheet(&t)
                    .id("options")
                    .role(Role::ListBox)
                    .min_w(wide)
                    .max_h(px(320.))
                    .overflow_y_scroll()
                    .track_scroll(&scroll)
                    .p(px(4.))
                    .children(rows);
                keys(list, &state, items, choose)
            },
        );
        let show = {
            let state = state.clone();
            move |open: bool, window: &mut Window, cx: &mut App| {
                state.update(cx, |s, cx| {
                    if open == s.open {
                        return;
                    }
                    if !open {
                        return s.hide(window, cx);
                    }
                    s.show(window, cx);
                    s.at = at.or(if s.by_keys() { step(&items, None, 1) } else { None });
                })
            }
        };
        let press = show.clone();
        let root = gpui_base::Select::new(self.id)
            .open(open)
            .disabled(self.disabled)
            .focus_handle(&focus)
            .content_focus_handle(&inner)
            .accessibility_label(self.label)
            .accessibility_value(chosen.unwrap_or(self.placeholder))
            .on_open_change(move |open, window, cx| show(open, window, cx))
            .w_full()
            .text_color(c.foreground);
        let turn = div()
            .id("field")
            .w_full()
            .map(|d| if self.disabled { d.opacity(0.5).cursor_not_allowed() } else { d.cursor_pointer() })
            .when(!self.disabled, |d| d.on_click(move |_, window, cx| press(!open, window, cx)))
            .child(list);
        root.child(feel.wire(turn))
    }
}
