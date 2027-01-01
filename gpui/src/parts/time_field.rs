use super::base::figures;
use crate::{Icon, InputGroup, InputState, Theme};
use gpui::prelude::*;
use gpui::{App, Entity, SharedString, Window, div, px};

/// Hours and minutes, typed: "7", "730" and "07:30" are all understood by [`TimeField::read`].
#[derive(IntoElement)]
pub struct TimeField {
    state: Entity<InputState>,
    label: SharedString,
    zone: Option<SharedString>,
}
impl TimeField {
    pub fn new(state: &Entity<InputState>, label: impl Into<SharedString>) -> Self {
        Self { state: state.clone(), label: label.into(), zone: None }
    }
    /// A short name of the time zone, after the time.
    pub fn zone(mut self, zone: impl Into<SharedString>) -> Self {
        self.zone = Some(zone.into());
        self
    }
    /// The hour and the minute that stand in the field, if they are a time of day.
    pub fn read(state: &Entity<InputState>, cx: &App) -> Option<(u8, u8)> {
        time(&state.read(cx).value())
    }
}
fn time(words: &str) -> Option<(u8, u8)> {
    let words = words.trim();
    let (hour, minute) = match words.split_once([':', '.']) {
        Some((h, m)) => (h, m),
        None if words.len() > 2 && words.is_ascii() => words.split_at(words.len() - 2),
        None => (words, "0"),
    };
    let digits = |s: &str| !s.is_empty() && s.len() <= 2 && s.bytes().all(|b| b.is_ascii_digit());
    if !digits(hour) || !digits(minute) {
        return None;
    }
    let (hour, minute) = (hour.parse().ok()?, minute.parse().ok()?);
    (hour < 24 && minute < 60).then_some((hour, minute))
}
impl RenderOnce for TimeField {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let words = self.state.read(cx).value();
        let wrong = !words.is_empty() && time(&words).is_none();
        let field = InputGroup::new(&self.state)
            .label(self.label)
            .invalid(wrong)
            .start(Icon::Clock)
            .when_some(self.zone, |d, zone| d.end(div().pr(px(8.)).text_size(t.metrics.fs_small).child(zone)));
        figures(div().w(px(160.))).child(field)
    }
}
#[cfg(test)]
mod tests {
    use super::time;
    #[test]
    fn the_ways_to_write_a_time() {
        assert_eq!(time("7"), Some((7, 0)));
        assert_eq!(time("730"), Some((7, 30)));
        assert_eq!(time(" 23:59 "), Some((23, 59)));
        for no in ["", "24:00", "12:60", "noon", "1:2:3", "12345"] {
            assert_eq!(time(no), None, "{no}");
        }
    }
}
