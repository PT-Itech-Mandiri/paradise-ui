use super::base::{Give, Then, figures, heading, pressable};
use crate::date::{Date, WEEKDAYS};
use crate::skin::ring;
use crate::{ButtonSize, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// The month that is shown and the day the keys are on.
struct Shown {
    at: Date,
    /// The chosen day that was followed last, so a day chosen from outside brings its month along.
    chosen: Option<Date>,
}
/// Days as a grid. The arrow keys go a day or a week, Page Up and Page Down a month, Home and End along the week. You keep
/// what is chosen: `on_choose` says which day was pressed.
#[derive(IntoElement)]
pub struct Calendar {
    id: ElementId,
    chosen: Vec<Date>,
    range: Option<(Date, Option<Date>)>,
    today: Date,
    off: Option<Rc<dyn Fn(Date) -> bool>>,
    on_choose: Option<Give<Date>>,
}
impl Calendar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), chosen: vec![], range: None, today: Date::today(), off: None, on_choose: None }
    }
    pub fn chosen(mut self, day: Option<Date>) -> Self {
        self.chosen = day.into_iter().collect();
        self
    }
    /// Several days.
    pub fn chosen_many(mut self, days: impl IntoIterator<Item = Date>) -> Self {
        self.chosen = days.into_iter().collect();
        self
    }
    /// From one day to another, or only from so far. [`range_after`] gives the range after a press.
    pub fn range(mut self, range: Option<(Date, Option<Date>)>) -> Self {
        self.range = range;
        self
    }
    /// The day it is for who looks at it.
    pub fn today(mut self, today: Date) -> Self {
        self.today = today;
        self
    }
    /// Days that cannot be chosen.
    pub fn disabled_days(mut self, off: impl Fn(Date) -> bool + 'static) -> Self {
        self.off = Some(Rc::new(off));
        self
    }
    pub fn on_choose(mut self, then: impl Fn(&Date, &mut Window, &mut App) + 'static) -> Self {
        self.on_choose = Some(Rc::new(then));
        self
    }
}
/// The range after `day` was pressed: the first press starts it, the second ends it, the next starts anew.
pub fn range_after(range: Option<(Date, Option<Date>)>, day: Date) -> (Date, Option<Date>) {
    match range {
        Some((from, None)) => (from.min(day), Some(from.max(day))),
        _ => (day, None),
    }
}
/// The 42 days of the six weeks a month is shown in, from a Monday.
pub(super) fn grid(month: Date) -> impl Iterator<Item = Date> {
    let first = Date::new(month.year, month.month, 1);
    let from = first.number() - first.weekday() as i64;
    let weeks = (first.weekday() + usize::from(crate::date::days_in(month.year, month.month))).div_ceil(7);
    (0..weeks as i64 * 7).map(move |i| Date::from_number(from + i))
}
impl RenderOnce for Calendar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let first = self.range.map(|r| r.0).or_else(|| self.chosen.first().copied());
        let today = self.today;
        let shown = window.use_keyed_state((self.id.clone(), "shown"), cx, |_, _| Shown { at: first.unwrap_or(today), chosen: first });
        if shown.read(cx).chosen != first {
            shown.update(cx, |s, _| {
                s.chosen = first;
                s.at = first.unwrap_or(s.at);
            });
        }
        let focus = window.use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle()).read(cx).clone();
        let keyed = focus.is_focused(window) && window.last_input_was_keyboard();
        let at = shown.read(cx).at;
        let size = m.h_sm + px(4.);
        let turn = |name: &'static str, icon: Icon, words: &str, by: i32| {
            let shown = shown.clone();
            IconButton::new((self.id.clone(), name), icon, words.to_string()).size(ButtonSize::Small).on_click(move |_, _, cx| {
                shown.update(cx, |s, cx| {
                    s.at = s.at.add_months(by);
                    cx.notify();
                })
            })
        };
        let head = div()
            .flex()
            .items_center()
            .justify_between()
            .child(turn("before", Icon::ChevronLeft, "The month before", -1))
            .child(heading(&t, format!("{} {}", at.month_name(), at.year)))
            .child(turn("after", Icon::ChevronRight, "The month after", 1));
        let names = div().flex().children(WEEKDAYS.map(|name| {
            div()
                .size(size)
                .flex()
                .items_center()
                .justify_center()
                .text_size(m.fs_small)
                .font_weight(FontWeight::MEDIUM)
                .text_color(c.muted_foreground)
                .child(SharedString::from(&name[..2]))
        }));
        let days: Vec<Date> = grid(at).collect();
        let off = self.off;
        let is_off = {
            let off = off.clone();
            move |d: Date| off.as_ref().is_some_and(|off| off(d))
        };
        let weeks: Vec<_> = days
            .chunks(7)
            .map(|week| {
                div().flex().children(week.iter().map(|&day| {
                    let outside = day.month != at.month;
                    let off = is_off(day);
                    let (from, to) = match self.range {
                        Some((from, to)) => (Some(from), to),
                        None => (None, None),
                    };
                    let end = from == Some(day) || to == Some(day);
                    let between = from.zip(to).is_some_and(|(a, b)| day > a && day < b);
                    let is = self.chosen.contains(&day) || end;
                    let then = self.on_choose.clone();
                    let shown = shown.clone();
                    let focus = focus.clone();
                    let go: Then = Rc::new(move |window, cx| {
                        focus.focus(window, cx);
                        shown.update(cx, |s, cx| {
                            s.at = day;
                            cx.notify();
                        });
                        if let Some(then) = &then {
                            then(&day, window, cx)
                        }
                    });
                    let id: ElementId = (self.id.clone(), format!("{}", day.number())).into();
                    let (button, _) = pressable(&id, day.long(), off, Some(go), window, cx);
                    let (over, ground) = (c.accent, if is { c.primary } else { crate::colour::CLEAR });
                    let ink = if is {
                        c.primary_foreground
                    } else if off || outside {
                        c.muted_foreground
                    } else if day == today {
                        c.link
                    } else {
                        c.foreground
                    };
                    let cell = figures(button.tab_stop(false).justify_center().relative().size(size).rounded(s.r_control))
                        .bg(ground)
                        .text_color(ink)
                        .when(is, |d| d.font_weight(FontWeight::BOLD).aria_selected(true))
                        .when(day == today, |d| d.font_weight(FontWeight::EXTRA_BOLD).underline())
                        .when(off, |d| d.opacity(0.6).line_through())
                        .when(!off && !is, |d| d.hover(move |d| d.bg(over)))
                        .child(day.day.to_string())
                        .when(keyed && day == at, |d| d.child(ring(&t, s.r_control, px(-2.))));
                    // The ground of a range runs from one end to the other.
                    div()
                        .py(px(1.))
                        .child(
                            div()
                                .when(between, |d| d.bg(c.accent))
                                .when(from == Some(day) && to.is_some_and(|b| b != day), |d| d.bg(c.accent).rounded_l(s.r_control))
                                .when(to == Some(day) && from != Some(day), |d| d.bg(c.accent).rounded_r(s.r_control))
                                .child(cell),
                        )
                }))
            })
            .collect();
        let keys = {
            let shown = shown.clone();
            let then = self.on_choose.clone();
            move |e: &gpui::KeyDownEvent, window: &mut Window, cx: &mut App| {
                let at = shown.read(cx).at;
                let to = match e.keystroke.key.as_str() {
                    "left" => at.add_days(-1),
                    "right" => at.add_days(1),
                    "up" => at.add_days(-7),
                    "down" => at.add_days(7),
                    "pageup" => at.add_months(-1),
                    "pagedown" => at.add_months(1),
                    "home" => at.add_days(-(at.weekday() as i64)),
                    "end" => at.add_days(6 - at.weekday() as i64),
                    "enter" | "space" => {
                        cx.stop_propagation();
                        if !off.as_ref().is_some_and(|off| off(at))
                            && let Some(then) = &then
                        {
                            then(&at, window, cx)
                        }
                        return;
                    }
                    _ => return,
                };
                cx.stop_propagation();
                shown.update(cx, |s, cx| {
                    s.at = to;
                    cx.notify();
                });
            }
        };
        div()
            .id(self.id)
            .role(Role::Grid)
            .aria_label(SharedString::from(format!("{} {}", at.month_name(), at.year)))
            .track_focus(&focus.tab_stop(true))
            .on_key_down(keys)
            .flex()
            .flex_col()
            .flex_none()
            .w(size * 7.)
            .gap(px(8.))
            .text_size(m.fs_control)
            .child(head)
            .child(div().flex().flex_col().child(names).children(weeks))
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn a_month_in_whole_weeks_and_a_range() {
        let days: Vec<_> = grid(Date::new(2027, 1, 15)).collect();
        assert_eq!((days.len(), days[0], days[34]), (35, Date::new(2026, 12, 28), Date::new(2027, 1, 31)));
        let (a, b) = (Date::new(2027, 1, 9), Date::new(2027, 1, 3));
        assert_eq!(range_after(None, a), (a, None));
        assert_eq!(range_after(Some((a, None)), b), (b, Some(a)));
        assert_eq!(range_after(Some((b, Some(a))), a), (a, None));
    }
}
