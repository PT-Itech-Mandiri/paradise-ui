use super::base::Then;
use crate::{Button, ButtonVariant, Icon, Theme};
use gpui::prelude::*;
use gpui::{App, FontWeight, Role, SharedString, Window, div, px};
use gpui_base::{Presence, transition};
use std::rc::Rc;

/// How saving stands.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum SaveState {
    /// Nothing to save: the bar is away.
    #[default]
    Clean,
    Unsaved,
    Saving,
    Saved,
    Failed,
}
impl SaveState {
    fn said(self) -> &'static str {
        match self {
            Self::Clean => "",
            Self::Unsaved => "You have unsaved changes",
            Self::Saving => "Saving",
            Self::Saved => "Saved",
            Self::Failed => "Could not save. Your changes are still here",
        }
    }
}
/// Stands at the foot of the page while there is something to save, and says how saving went. You keep the state.
#[derive(IntoElement)]
pub struct SaveBar {
    state: SaveState,
    message: Option<SharedString>,
    save: Option<Then>,
    discard: Option<Then>,
}
impl SaveBar {
    pub fn new(state: SaveState) -> Self {
        Self { state, message: None, save: None, discard: None }
    }
    /// Other words for the state, such as why it failed.
    pub fn message(mut self, message: impl Into<SharedString>) -> Self {
        self.message = Some(message.into());
        self
    }
    pub fn on_save(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.save = Some(Rc::new(then));
        self
    }
    /// Without it there is no button to throw the changes away.
    pub fn on_discard(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.discard = Some(Rc::new(then));
        self
    }
}
#[derive(Default)]
struct Last(SaveState, Option<SharedString>);
impl RenderOnce for SaveBar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let clean = self.state == SaveState::Clean;
        // While it goes away it still says what it said.
        let last = window.use_keyed_state("save-bar-last", cx, |_, _| Last::default());
        if !clean {
            last.update(cx, |l, _| *l = Last(self.state, self.message.clone()));
        }
        let (state, message) = {
            let l = last.read(cx);
            (l.0, l.1.clone())
        };
        let come = transition("save-bar-way", if clean { 0_f32 } else { 1. }, t.pop(), window, cx);
        let at = Presence::new("save-bar", !clean).transition(t.pop()).sample(window, cx);
        if !at.should_render() {
            return div().w_full().into_any_element();
        }
        let busy = matches!(state, SaveState::Saving | SaveState::Saved);
        let said = message.unwrap_or_else(|| state.said().into());
        let (ink, icon) = match state {
            SaveState::Failed => (c.destructive, Some(Icon::Alert)),
            SaveState::Saved => (c.success, Some(Icon::Check)),
            _ => (c.card_foreground, None),
        };
        let words = div()
            .id("said")
            .role(Role::Status)
            .aria_label(said.clone())
            .flex()
            .flex_1()
            .min_w(px(220.))
            .items_center()
            .gap(px(8.))
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(ink)
            .children(icon.map(|i| i.size(px(18.)).colour(ink)))
            .child(div().min_w_0().child(said));
        let discard = self.discard.map(|then| {
            Button::new("discard", "Discard")
                .variant(ButtonVariant::Ghost)
                .disabled(busy)
                .on_click(move |_, window, cx| then(window, cx))
        });
        let then = self.save.filter(|_| state != SaveState::Saved);
        let save = Button::new("save", match state {
            SaveState::Failed => "Try again",
            SaveState::Saved => "Saved",
            _ => "Save",
        })
        .loading(state == SaveState::Saving)
        .when(state == SaveState::Saved, |b| b.icon(Icon::Check))
        .on_click(move |_, window, cx| {
            if let Some(then) = &then {
                then(window, cx)
            }
        });
        div()
            .w_full()
            .min_w_0()
            .relative()
            .top(t.shape.box_shift * (1. - come))
            .opacity(come.clamp(0., 1.))
            .child(
                div()
                    .flex()
                    .flex_wrap()
                    .items_center()
                    .justify_between()
                    .gap_x(px(16.))
                    .gap_y(px(8.))
                    .p(px(12.))
                    .rounded(s.r_box)
                    .border_1()
                    .border_color(c.edge)
                    .bg(c.card)
                    .text_color(c.card_foreground)
                    .text_size(m.fs_control)
                    .shadow(s.sh_pop.clone())
                    .child(words)
                    .child(div().flex().items_center().gap(px(8.)).children(discard).child(save)),
            )
            .into_any_element()
    }
}
