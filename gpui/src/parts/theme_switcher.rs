use super::base::Give;
use crate::theme::{self, Mode};
use crate::{Icon, Segment, SegmentedControl, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, Window};
use std::rc::Rc;

/// Light, dark, or as the computer has it. Without [`ThemeSwitcher::on_change`] it changes the look of the app at once.
#[derive(IntoElement)]
pub struct ThemeSwitcher {
    id: ElementId,
    only_icons: bool,
    small: bool,
    on_change: Option<Give<Mode>>,
}
impl ThemeSwitcher {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), only_icons: false, small: false, on_change: None }
    }
    /// Only the pictures, as in a bar.
    pub fn icons_only(mut self) -> Self {
        self.only_icons = true;
        self
    }
    pub fn small(mut self) -> Self {
        self.small = true;
        self
    }
    /// Keep the choice yourself, and hand it to [`crate::theme::change`].
    pub fn on_change(mut self, then: impl Fn(&Mode, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for ThemeSwitcher {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let now = match Theme::of(cx).look.mode {
            Mode::Light => "light",
            Mode::Dark => "dark",
            Mode::System => "system",
        };
        let then = self.on_change;
        let mut control = SegmentedControl::new(self.id, "Theme", now).on_change(move |value, window, cx| {
            let mode = match value.as_ref() {
                "light" => Mode::Light,
                "dark" => Mode::Dark,
                _ => Mode::System,
            };
            match &then {
                Some(then) => then(&mode, window, cx),
                None => theme::change(cx, |look| look.mode = mode),
            }
        });
        if self.small {
            control = control.small();
        }
        for (value, words, icon) in
            [("light", "Light", Icon::Sun), ("dark", "Dark", Icon::Moon), ("system", "System", Icon::DeviceDesktop)]
        {
            let one = Segment::new(value, words);
            control = control.segment(if self.only_icons { one.icon_only(icon) } else { one.icon(icon) });
        }
        control
    }
}
