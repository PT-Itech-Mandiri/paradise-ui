use super::base::{Give, figures, pressable};
use crate::skin::ring;
use crate::{ButtonSize, Icon, IconButton, Popover, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// One reaction and how many gave it.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Reaction {
    pub emoji: SharedString,
    pub count: usize,
    /// You are one of them.
    pub mine: bool,
}
/// The choices when you give none, each with its name.
pub const REACTIONS: [(&str, &str); 10] = [
    ("👍", "Thumbs up"),
    ("👎", "Thumbs down"),
    ("✅", "Check"),
    ("⭐", "Star"),
    ("🔧", "Wrench"),
    ("🔥", "Fire"),
    ("🚀", "Rocket"),
    ("📌", "Pin"),
    ("❓", "Question"),
    ("🎉", "Party popper"),
];
/// Adds your own reaction, or takes it back. One with nobody left is gone.
pub fn toggle_reaction(list: &[Reaction], emoji: &str) -> Vec<Reaction> {
    if !list.iter().any(|r| r.emoji.as_ref() == emoji) {
        let mine = Reaction { emoji: emoji.to_string().into(), count: 1, mine: true };
        return list.iter().cloned().chain([mine]).collect();
    }
    list.iter()
        .filter_map(|r| {
            if r.emoji.as_ref() != emoji {
                return Some(r.clone());
            }
            let count = if r.mine { r.count.saturating_sub(1) } else { r.count + 1 };
            (count > 0).then(|| Reaction { count, mine: !r.mine, ..r.clone() })
        })
        .collect()
}
/// What people think of something, in short: a key for each reaction with its count, and one to add another. You keep them.
#[derive(IntoElement)]
pub struct Reactions {
    id: ElementId,
    reactions: Rc<Vec<Reaction>>,
    choices: Vec<(SharedString, SharedString)>,
    disabled: bool,
    on_change: Option<Give<Vec<Reaction>>>,
}
impl Reactions {
    pub fn new(id: impl Into<ElementId>, reactions: impl IntoIterator<Item = Reaction>) -> Self {
        Self {
            id: id.into(),
            reactions: Rc::new(reactions.into_iter().collect()),
            choices: REACTIONS.iter().map(|(e, n)| ((*e).into(), (*n).into())).collect(),
            disabled: false,
            on_change: None,
        }
    }
    /// Your own choices, each with its name.
    pub fn choices(mut self, choices: impl IntoIterator<Item = (impl Into<SharedString>, impl Into<SharedString>)>) -> Self {
        self.choices = choices.into_iter().map(|(e, n)| (e.into(), n.into())).collect();
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Vec<Reaction>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
/// A small outlined key, coloured when it is yours.
fn key(
    id: ElementId,
    label: String,
    on: bool,
    disabled: bool,
    then: super::base::Then,
    t: &Theme,
    window: &mut Window,
    cx: &mut App,
) -> gpui_base::Button {
    let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
    let (button, ringed) = pressable(&id, label, disabled, Some(then), window, cx);
    let over = c.accent;
    button
        .relative()
        .justify_center()
        .gap(px(6.))
        .h(m.h_sm)
        .min_w(m.h_sm)
        .px(px(10.))
        .rounded(s.r_control)
        .border_1()
        .border_color(if on { c.link } else { c.input })
        .bg(if on { c.accent } else { c.card })
        .text_color(if on { c.link } else { c.foreground })
        .text_size(m.fs_small)
        .font_weight(FontWeight::SEMIBOLD)
        .when(disabled, |d| d.opacity(0.5))
        .when(!disabled, |d| d.hover(move |d| d.bg(over)))
        .when(on, |d| d.aria_selected(true))
        .when(ringed, |d| d.child(ring(t, s.r_control, px(2.))))
}
impl RenderOnce for Reactions {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (reactions, choices, then) = (self.reactions, Rc::new(self.choices), self.on_change);
        let name_of = |emoji: &SharedString| {
            choices.iter().find(|c| c.0 == *emoji).map_or_else(|| emoji.clone(), |c| c.1.clone())
        };
        let toggle = {
            let (reactions, then) = (reactions.clone(), then.clone());
            Rc::new(move |emoji: &str, window: &mut Window, cx: &mut App| {
                if let Some(then) = &then {
                    then(&toggle_reaction(&reactions, emoji), window, cx)
                }
            })
        };
        let keys: Vec<_> = reactions
            .iter()
            .map(|r| {
                let (toggle, emoji) = (toggle.clone(), r.emoji.clone());
                let press: super::base::Then = Rc::new(move |window, cx| toggle(&emoji, window, cx));
                let id: ElementId = (self.id.clone(), r.emoji.clone()).into();
                let label = format!("{}, {}", name_of(&r.emoji), r.count);
                key(id, label, r.mine, self.disabled, press, &t, window, cx)
                    .child(r.emoji.clone())
                    .child(figures(div()).child(r.count.to_string()))
            })
            .collect();
        let add = (!self.disabled).then(|| {
            let (id, mine) = (self.id.clone(), reactions.clone());
            let trigger = IconButton::new((self.id.clone(), "add"), Icon::Plus, "Add reaction").size(ButtonSize::Small);
            Popover::new((self.id.clone(), "more"), trigger).width(px(216.)).content(move |close, window, cx| {
                let t = Theme::of(cx);
                div().flex().flex_wrap().gap(px(4.)).children(choices.iter().map(|(emoji, name)| {
                    let on = mine.iter().any(|r| r.emoji == *emoji && r.mine);
                    let (toggle, close, picked) = (toggle.clone(), close.clone(), emoji.clone());
                    let press: super::base::Then = Rc::new(move |window, cx| {
                        toggle(&picked, window, cx);
                        close(window, cx)
                    });
                    let key_id: ElementId = (ElementId::from((id.clone(), "choice")), emoji.clone()).into();
                    key(key_id, name.to_string(), on, false, press, &t, window, cx).w(px(34.)).px_0().child(emoji.clone())
                }))
            })
        });
        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label("Reactions")
            .flex()
            .flex_wrap()
            .items_center()
            .gap(px(6.))
            .min_w_0()
            .children(keys)
            .children(add)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn mine_is_added_and_taken_back() {
        let theirs = Reaction { emoji: "a".into(), count: 2, mine: false };
        let one = toggle_reaction(std::slice::from_ref(&theirs), "a");
        assert_eq!((one[0].count, one[0].mine), (3, true));
        assert_eq!(toggle_reaction(&one, "a"), vec![theirs.clone()]);
        let two = toggle_reaction(&[theirs], "b");
        assert_eq!(toggle_reaction(&two, "b").len(), 1);
    }
}
