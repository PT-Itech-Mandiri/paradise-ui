use super::base::{figures, ring_inside};
use crate::date::{Date, WEEKDAYS, days_in};
use crate::{Button, ButtonSize, ButtonVariant, Icon, IconButton, Popover, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Hsla, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// The colour of something in a month or a plan.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum EventTone {
    #[default]
    Primary,
    Success,
    Warning,
    Info,
    Destructive,
}
impl EventTone {
    /// The ground, the words and the line of it.
    pub(super) fn colours(self, t: &Theme) -> (Hsla, Hsla, Hsla) {
        let c = &t.colours;
        match self {
            EventTone::Primary => (c.primary, c.primary_foreground, t.shape.fill_line),
            EventTone::Success => (c.success_soft, c.success, c.success),
            EventTone::Warning => (c.warning_soft, c.warning, c.warning),
            EventTone::Info => (c.info_soft, c.info, c.info),
            EventTone::Destructive => (c.destructive_soft, c.destructive, c.destructive),
        }
    }
}
/// Something that happens in a month.
#[derive(Clone, Debug, PartialEq)]
pub struct CalendarEvent {
    pub id: SharedString,
    pub title: SharedString,
    pub date: Date,
    /// The last day, for one that takes more than a day.
    pub end: Option<Date>,
    pub tone: EventTone,
}
impl CalendarEvent {
    pub fn new(id: impl Into<SharedString>, title: impl Into<SharedString>, date: Date) -> Self {
        Self { id: id.into(), title: title.into(), date, end: None, tone: EventTone::default() }
    }
    pub fn until(mut self, end: Date) -> Self {
        self.end = Some(end);
        self
    }
    pub fn tone(mut self, tone: EventTone) -> Self {
        self.tone = tone;
        self
    }
}
/// The day a week starts with.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum WeekStart {
    #[default]
    Monday,
    Sunday,
}
impl WeekStart {
    /// How far into its week a day is.
    fn place(self, day: Date) -> i64 {
        ((day.weekday() + usize::from(self == WeekStart::Sunday)) % 7) as i64
    }
}
/// The whole weeks that hold a month.
pub fn month_weeks(month: Date, start: WeekStart) -> Vec<Vec<Date>> {
    let first = Date::new(month.year, month.month, 1);
    let last = Date::new(month.year, month.month, days_in(month.year, month.month));
    let mut day = first.add_days(-start.place(first));
    let mut weeks = vec![];
    while day <= last {
        weeks.push((0..7).map(|i| day.add_days(i)).collect());
        day = day.add_days(7);
    }
    weeks
}
fn events_on(events: &[CalendarEvent], day: Date) -> Vec<&CalendarEvent> {
    events.iter().filter(|e| e.date <= day && e.end.unwrap_or(e.date) >= day).collect()
}
/// Where a key takes the day. Nothing for any other key.
fn move_day(day: Date, key: &str, start: WeekStart, shift: bool) -> Option<Date> {
    Some(match key {
        "left" => day.add_days(-1),
        "right" => day.add_days(1),
        "up" => day.add_days(-7),
        "down" => day.add_days(7),
        "home" => day.add_days(-start.place(day)),
        "end" => day.add_days(6 - start.place(day)),
        "pageup" => day.add_months(if shift { -12 } else { -1 }),
        "pagedown" => day.add_months(if shift { 12 } else { 1 }),
        _ => return None,
    })
}
type Day = Rc<dyn Fn(Date, &mut Window, &mut App)>;
type Event = Rc<dyn Fn(&CalendarEvent, &mut Window, &mut App)>;
#[derive(Clone, Copy)]
struct At {
    shown: Date,
    picked: Date,
}
/// A month with what happens in it. The arrows go a day or a week, Home and End to the ends of the week, Page Up and Page
/// Down a month, with Shift a year.
#[derive(IntoElement)]
pub struct MonthCalendar {
    id: ElementId,
    events: Vec<CalendarEvent>,
    month: Option<Date>,
    today: Option<Date>,
    start: WeekStart,
    max: usize,
    on_day: Option<Day>,
    on_event: Option<Event>,
}
impl MonthCalendar {
    pub fn new(id: impl Into<ElementId>, events: impl IntoIterator<Item = CalendarEvent>) -> Self {
        Self {
            id: id.into(),
            events: events.into_iter().collect(),
            month: None,
            today: None,
            start: WeekStart::default(),
            max: 3,
            on_day: None,
            on_event: None,
        }
    }
    /// The month that is shown first, by any day of it.
    pub fn month(mut self, month: Date) -> Self {
        self.month = Some(month);
        self
    }
    pub fn today(mut self, today: Date) -> Self {
        self.today = Some(today);
        self
    }
    pub fn week_start(mut self, start: WeekStart) -> Self {
        self.start = start;
        self
    }
    /// Events shown in a day before the rest goes behind "+n".
    pub fn max(mut self, max: usize) -> Self {
        self.max = max.max(1);
        self
    }
    pub fn on_day(mut self, then: impl Fn(Date, &mut Window, &mut App) + 'static) -> Self {
        self.on_day = Some(Rc::new(then));
        self
    }
    pub fn on_event(mut self, then: impl Fn(&CalendarEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_event = Some(Rc::new(then));
        self
    }
}
fn chip(id: ElementId, event: &CalendarEvent, then: &Option<Event>, t: &Theme) -> impl IntoElement + use<> {
    let (ground, ink, _) = event.tone.colours(t);
    let (then, one) = (then.clone(), event.clone());
    div()
        .id(id)
        .role(Role::Button)
        .aria_label(event.title.clone())
        .w_full()
        .min_w_0()
        .truncate()
        .px(px(6.))
        .rounded(t.shape.r_tag)
        .bg(ground)
        .text_color(ink)
        .text_size(t.metrics.fs_small)
        .line_height(px(20.))
        .font_weight(FontWeight::SEMIBOLD)
        .cursor_pointer()
        .child(event.title.clone())
        .on_click(move |_, window, cx| {
            cx.stop_propagation();
            if let Some(then) = &then {
                then(&one, window, cx)
            }
        })
}
impl RenderOnce for MonthCalendar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let today = self.today.unwrap_or_else(Date::today);
        let first = self.month.unwrap_or(today);
        let at = window.use_keyed_state((self.id.clone(), "at"), cx, move |_, _| At {
            shown: Date::new(first.year, first.month, 1),
            picked: today,
        });
        let focus = window.use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle()).read(cx).clone();
        let keyed = focus.is_focused(window) && window.last_input_was_keyboard();
        let At { shown, picked } = *at.read(cx);
        let in_month = |d: Date| d.year == shown.year && d.month == shown.month;
        // The day the keys are on: the one last gone to, today, or the first of the month.
        let active = if in_month(picked) { picked } else if in_month(today) { today } else { shown };
        let (events, start, max) = (Rc::new(self.events), self.start, self.max);
        let (on_day, on_event) = (self.on_day, self.on_event);
        let weeks = month_weeks(shown, start);
        let title = format!("{} {}", shown.month_name(), shown.year);
        let turn = |name: &'static str, icon: Icon, words: &'static str, by: i32| {
            let at = at.clone();
            IconButton::new((self.id.clone(), name), icon, words).size(ButtonSize::Small).on_click(move |_, _, cx| {
                at.update(cx, |a, cx| {
                    a.shown = a.shown.add_months(by);
                    cx.notify();
                })
            })
        };
        let head = div()
            .flex()
            .items_center()
            .justify_between()
            .gap(px(8.))
            .child(turn("back", Icon::ChevronLeft, "Previous month", -1))
            .child(
                div()
                    .font_family(t.fonts.heading.clone())
                    .font_weight(FontWeight(s.w_title))
                    .child(title.clone()),
            )
            .child(turn("on", Icon::ChevronRight, "Next month", 1));
        let names = div().flex().children(weeks[0].iter().map(|day| {
            div()
                .flex_1()
                .py(px(6.))
                .text_center()
                .text_size(m.fs_small)
                .font_weight(FontWeight::MEDIUM)
                .text_color(c.muted_foreground)
                .child(WEEKDAYS[day.weekday()][..2].to_string())
        }));
        let rows: Vec<_> = weeks
            .iter()
            .map(|week| {
                let cells: Vec<_> = week
                    .iter()
                    .enumerate()
                    .map(|(i, &day)| {
                        let all = events_on(&events, day);
                        // One more line for "+n" costs the room of an event, so a day that is over by one shows all.
                        let fits = if all.len() <= max { all.len() } else { max.saturating_sub(1) };
                        let number = day.number() as usize;
                        let is_today = day == today;
                        let label = format!(
                            "{}{}{}",
                            day.long(),
                            if is_today { ", today" } else { "" },
                            match all.len() {
                                0 => String::new(),
                                1 => ", 1 event".into(),
                                n => format!(", {n} events"),
                            }
                        );
                        let chips: Vec<_> = all[..fits]
                            .iter()
                            .map(|e| {
                                let id: ElementId = (ElementId::from(("event", number)), e.id.clone()).into();
                                chip(id, e, &on_event, &t)
                            })
                            .collect();
                        let more = (all.len() > fits).then(|| {
                            let rest: Vec<CalendarEvent> = all.iter().map(|e| (*e).clone()).collect();
                            let trigger = Button::new(("more", number), format!("+{}", all.len() - fits))
                                .variant(ButtonVariant::Ghost)
                                .size(ButtonSize::Small)
                                .full();
                            let on_event = on_event.clone();
                            Popover::new(("more-events", number), trigger)
                                .title(day.long())
                                .width(px(240.))
                                .content(move |_, _, cx| {
                                    let t = Theme::of(cx);
                                    div().flex().flex_col().gap(px(4.)).mt(px(4.)).children(rest.iter().map(|e| {
                                        let id: ElementId = (ElementId::from(("all", number)), e.id.clone()).into();
                                        chip(id, e, &on_event, &t)
                                    }))
                                })
                        });
                        let (press_at, then, focus) = (at.clone(), on_day.clone(), focus.clone());
                        div()
                            .id(("day", number))
                            .role(Role::Cell)
                            .aria_label(SharedString::from(label))
                            .relative()
                            .flex()
                            .flex_col()
                            .flex_1()
                            .min_w_0()
                            .min_h(px(96.))
                            .gap(px(2.))
                            .p(px(4.))
                            .border_t_1()
                            .border_color(c.border)
                            .when(i > 0, |d| d.border_l_1())
                            .when(!in_month(day), |d| d.bg(c.muted).text_color(c.muted_foreground))
                            .cursor_pointer()
                            .child(
                                figures(div())
                                    .flex()
                                    .flex_none()
                                    .self_end()
                                    .items_center()
                                    .justify_center()
                                    .size(px(24.))
                                    .rounded_full()
                                    .text_size(m.fs_small)
                                    .when(is_today, |d| {
                                        d.bg(c.primary).text_color(c.primary_foreground).font_weight(FontWeight::BOLD)
                                    })
                                    .child(day.day.to_string()),
                            )
                            .children(chips)
                            .children(more)
                            .when(keyed && day == active, |d| d.child(ring_inside(&t, px(0.))))
                            .on_click(move |_, window, cx| {
                                focus.focus(window, cx);
                                press_at.update(cx, |a, cx| {
                                    a.picked = day;
                                    cx.notify();
                                });
                                if let Some(then) = &then {
                                    then(day, window, cx)
                                }
                            })
                    })
                    .collect();
                div().flex().children(cells)
            })
            .collect();
        let keys = {
            let (at, then) = (at.clone(), on_day.clone());
            move |e: &gpui::KeyDownEvent, window: &mut Window, cx: &mut App| {
                let key = e.keystroke.key.as_str();
                if let Some(to) = move_day(active, key, start, e.keystroke.modifiers.shift) {
                    at.update(cx, |a, cx| {
                        (a.picked, a.shown) = (to, Date::new(to.year, to.month, 1));
                        cx.notify();
                    });
                } else if matches!(key, "enter" | "space") {
                    if let Some(then) = &then {
                        then(active, window, cx)
                    }
                } else {
                    return;
                }
                cx.stop_propagation();
            }
        };
        div()
            .flex()
            .flex_col()
            .gap(px(8.))
            .w_full()
            .min_w_0()
            .text_size(m.fs_control)
            .child(head)
            .child(
                div()
                    .id(self.id)
                    .role(Role::Grid)
                    .aria_label(SharedString::from(format!("Calendar, {title}")))
                    .track_focus(&focus.tab_stop(true))
                    .on_key_down(keys)
                    .overflow_hidden()
                    .rounded(s.r_field)
                    .border_1()
                    .border_color(c.edge)
                    .bg(c.card)
                    .text_color(c.card_foreground)
                    .child(names)
                    .children(rows),
            )
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn whole_weeks_and_where_the_keys_go() {
        let weeks = month_weeks(Date::new(2027, 1, 15), WeekStart::Monday);
        assert_eq!((weeks.len(), weeks[0][0], weeks[4][6]), (5, Date::new(2026, 12, 28), Date::new(2027, 1, 31)));
        assert_eq!(month_weeks(Date::new(2027, 1, 1), WeekStart::Sunday)[0][0], Date::new(2026, 12, 27));
        let day = Date::new(2027, 1, 31);
        assert_eq!(move_day(day, "pagedown", WeekStart::Monday, false), Some(Date::new(2027, 2, 28)));
        assert_eq!(move_day(day, "home", WeekStart::Monday, false), Some(Date::new(2027, 1, 25)));
        assert_eq!(move_day(day, "x", WeekStart::Monday, false), None);
        let long = CalendarEvent::new("a", "A", Date::new(2027, 1, 4)).until(Date::new(2027, 1, 6));
        assert_eq!(events_on(std::slice::from_ref(&long), Date::new(2027, 1, 5)).len(), 1);
    }
}
