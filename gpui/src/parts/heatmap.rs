use super::base::figures;
use crate::colour::mix;
use crate::date::{Date, WEEKDAYS};
use crate::skin::ring;
use crate::{ButtonSize, ButtonVariant, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Hsla, Pixels, Role, SharedString, Window, div, px};
use gpui_base::ElementExt as _;
use std::collections::BTreeMap;
use std::rc::Rc;

const CELL: Pixels = px(14.);
const GAP: Pixels = px(3.);
const SIDE: Pixels = px(34.);
/// Weeks that end with the one `end` is in, the oldest first, each from its Monday. The days after `end` are left out.
fn weeks_to(end: Date, weeks: usize) -> Vec<Vec<Date>> {
    let first = end.number() - end.weekday() as i64;
    (0..weeks)
        .map(|w| {
            let monday = first - ((weeks - 1 - w) * 7) as i64;
            (0..7).map(|d| monday + d).filter(|n| *n <= end.number()).map(Date::from_number).collect()
        })
        .collect()
}
/// Days in a row: the run that reaches to `end`, and the longest there was. A day that is not over yet does not break a run.
pub fn streaks(days: &BTreeMap<Date, u32>, end: Date) -> (u32, u32) {
    let (mut best, mut run, mut before) = (0, 0, None::<i64>);
    for day in days.iter().filter(|(d, n)| **n > 0 && **d <= end).map(|(d, _)| d.number()) {
        run = if before == Some(day - 1) { run + 1 } else { 1 };
        best = best.max(run);
        before = Some(day);
    }
    let now = if before.is_some_and(|b| b >= end.number() - 1) { run } else { 0 };
    (now, best)
}
struct Seen {
    wide: Pixels,
    page: usize,
    at: Date,
}
/// A year of days. The more was done on a day, the larger and darker its square, so it reads without colour as well. The
/// arrow keys go from day to day, and the line below says what one is on. It shows the weeks there is room for.
#[derive(IntoElement)]
pub struct Heatmap {
    id: ElementId,
    label: SharedString,
    days: Rc<BTreeMap<Date, u32>>,
    end: Date,
    weeks: usize,
    steps: [u32; 4],
    unit: (SharedString, SharedString),
    on_pick: Option<Rc<dyn Fn(Date, u32, &mut Window, &mut App)>>,
}
impl Heatmap {
    /// `days` says how much was done on which day, and `end` is the last day.
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        days: impl IntoIterator<Item = (Date, u32)>,
        end: Date,
    ) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            days: Rc::new(days.into_iter().collect()),
            end,
            weeks: 53,
            steps: [1, 3, 6, 10],
            unit: ("entry".into(), "entries".into()),
            on_pick: None,
        }
    }
    pub fn weeks(mut self, weeks: usize) -> Self {
        self.weeks = weeks.max(4);
        self
    }
    /// From how many on a square gets its first, second, third and fourth size.
    pub fn steps(mut self, steps: [u32; 4]) -> Self {
        self.steps = steps;
        self
    }
    /// One and several of what is counted.
    pub fn unit(mut self, one: impl Into<SharedString>, several: impl Into<SharedString>) -> Self {
        self.unit = (one.into(), several.into());
        self
    }
    pub fn on_pick(mut self, then: impl Fn(Date, u32, &mut Window, &mut App) + 'static) -> Self {
        self.on_pick = Some(Rc::new(then));
        self
    }
}
fn square(level: usize, t: &Theme) -> gpui::Div {
    let c = &t.colours;
    let quiet: Hsla = c.foreground.opacity(0.1);
    let one = div().relative().flex_none().size(CELL).flex().items_center().justify_center().child(
        div().absolute().inset_0().rounded(px(3.)).bg(quiet),
    );
    if level == 0 {
        return one;
    }
    let side = CELL * (0.34 + level as f32 * 0.165);
    one.child(div().relative().size(side).rounded(px(3.)).bg(mix(c.card, c.primary, (level as f32 * 16. + 36.) / 100.)))
}
impl RenderOnce for Heatmap {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let end = self.end;
        let seen = window.use_keyed_state((self.id.clone(), "seen"), cx, |_, _| Seen { wide: px(0.), page: 0, at: end });
        let focus = window.use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle()).read(cx).clone();
        let keyed = focus.is_focused(window) && window.last_input_was_keyboard();
        let (wide, page, at) = {
            let s = seen.read(cx);
            (if s.wide > px(0.) { s.wide } else { px(960.) }, s.page, s.at.min(end))
        };
        let all = weeks_to(end, self.weeks);
        let fit = (((wide - SIDE) / (CELL + GAP)) as usize).clamp(4, self.weeks);
        let pages = self.weeks.div_ceil(fit);
        let page = page.min(pages - 1);
        let start = self.weeks.saturating_sub((page + 1) * fit);
        let shown = &all[start..(start + fit).min(self.weeks)];
        let first = shown[0][0];
        let last = shown.iter().rev().find_map(|w| w.last()).copied().unwrap_or(end);
        let at = if at >= first && at <= last { at } else { last };
        let (days, steps, unit) = (self.days.clone(), self.steps, self.unit.clone());
        let say = move |d: Date| {
            let n = days.get(&d).copied().unwrap_or(0);
            let what = match n {
                0 => format!("No {}", unit.1),
                1 => format!("1 {}", unit.0),
                _ => format!("{n} {}", unit.1),
            };
            format!("{what} on {}", d.long())
        };
        let turn = |name: &'static str, icon: Icon, words: &'static str, to: usize, off: bool| {
            let seen = seen.clone();
            IconButton::new((self.id.clone(), name), icon, words)
                .size(ButtonSize::Small)
                .variant(ButtonVariant::Outline)
                .disabled(off)
                .on_click(move |_, _, cx| {
                    seen.update(cx, |s, cx| {
                        s.page = to;
                        cx.notify();
                    })
                })
        };
        let short = |d: Date| format!("{} {}", &d.month_name()[..3], d.year);
        let head = div()
            .flex()
            .items_center()
            .gap(px(8.))
            .child(div().flex_1().min_w_0().font_weight(FontWeight::SEMIBOLD).child(format!("{} to {}", short(first), short(last))))
            .when(pages > 1, |d| {
                d.child(turn("earlier", Icon::ChevronLeft, "Earlier weeks", page + 1, page + 1 >= pages))
                    .child(turn("later", Icon::ChevronRight, "Later weeks", page.saturating_sub(1), page == 0))
            });
        let months = div().relative().h(px(20.)).ml(SIDE).text_size(px(12.)).text_color(c.muted_foreground).children(
            shown.iter().enumerate().filter_map(|(i, week)| {
                let d = week[0];
                let new = match i.checked_sub(1) {
                    Some(before) => shown[before][0].month != d.month,
                    None => d.day <= 14,
                };
                (new && i + 2 <= shown.len())
                    .then(|| div().absolute().top_0().left((CELL + GAP) * i as f32).child(d.month_name()[..3].to_string()))
            }),
        );
        let pick = self.on_pick.clone();
        let rows = (0..7).map(|row| {
            let name = (row % 2 == 0).then(|| WEEKDAYS[row][..3].to_string());
            div()
                .flex()
                .items_center()
                .gap(GAP)
                .child(div().w(SIDE - GAP).flex_none().text_size(px(12.)).line_height(px(12.)).text_color(c.muted_foreground).children(name))
                .children(shown.iter().map(|week| {
                    let Some(&d) = week.get(row) else { return div().size(CELL).flex_none().into_any_element() };
                    let n = self.days.get(&d).copied().unwrap_or(0);
                    let level = steps.iter().filter(|s| n >= **s).count();
                    let (seen, pick, focus) = (seen.clone(), pick.clone(), focus.clone());
                    let ink = c.foreground;
                    square(level, &t)
                        .id(("day", d.number() as usize))
                        .role(Role::Cell)
                        .aria_label(SharedString::from(say(d)))
                        .rounded(px(3.))
                        .border_color(ink)
                        .hover(move |s| s.border_1())
                        .on_click(move |_, window, cx| {
                            focus.focus(window, cx);
                            seen.update(cx, |s, cx| {
                                s.at = d;
                                cx.notify();
                            });
                            if let Some(pick) = &pick {
                                pick(d, n, window, cx)
                            }
                        })
                        .when(keyed && d == at, |s| s.child(ring(&t, px(3.), px(1.))))
                        .into_any_element()
                }))
        });
        let (now, best) = streaks(&self.days, end);
        let told = if at != end {
            say(at)
        } else {
            format!("{now} {} in a row, {best} at best", if now == 1 { "day" } else { "days" })
        };
        let foot = div()
            .flex()
            .flex_wrap()
            .justify_between()
            .items_center()
            .gap(px(12.))
            .text_size(m.fs_small)
            .text_color(c.muted_foreground)
            .child(figures(div()).child(told))
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(4.))
                    .child(div().mr(px(4.)).child("Less"))
                    .children((0..5).map(|level| square(level, &t)))
                    .child(div().ml(px(4.)).child("More")),
            );
        let keys = {
            let (seen, pick, days) = (seen.clone(), self.on_pick, self.days.clone());
            let (weeks, oldest) = (self.weeks, all[0][0]);
            move |e: &gpui::KeyDownEvent, window: &mut Window, cx: &mut App| {
                let to = match e.keystroke.key.as_str() {
                    "left" => at.add_days(-7),
                    "right" => at.add_days(7),
                    "up" => at.add_days(-1),
                    "down" => at.add_days(1),
                    "pageup" => at.add_days(-7 * fit as i64),
                    "pagedown" => at.add_days(7 * fit as i64),
                    "home" => first,
                    "end" => last,
                    "enter" | "space" => {
                        cx.stop_propagation();
                        if let Some(pick) = &pick {
                            pick(at, days.get(&at).copied().unwrap_or(0), window, cx)
                        }
                        return;
                    }
                    _ => return,
                };
                cx.stop_propagation();
                let to = to.clamp(oldest, end);
                let week = ((to.number() - oldest.number()) / 7) as usize;
                seen.update(cx, |s, cx| {
                    (s.at, s.page) = (to, (weeks - 1 - week.min(weeks - 1)) / fit);
                    cx.notify();
                });
            }
        };
        let measure = seen.clone();
        let stop = focus.clone().tab_stop(true);
        div()
            .flex()
            .flex_col()
            .gap(px(12.))
            .w_full()
            .min_w_0()
            .text_size(m.fs_control)
            .child(head)
            .child(
                div()
                    .id(self.id.clone())
                    .role(Role::Grid)
                    .aria_label(self.label.clone())
                    .track_focus(&stop)
                    .on_key_down(keys)
                    .flex()
                    .flex_col()
                    .child(months)
                    .child(div().flex().flex_col().gap(GAP).children(rows)),
            )
            .child(foot)
            .on_prepaint(move |b, window, cx| {
                let moved = measure.update(cx, |s, _| std::mem::replace(&mut s.wide, b.size.width) != b.size.width);
                if moved {
                    let measure = measure.clone();
                    window.on_next_frame(move |_, cx| measure.update(cx, |_, cx| cx.notify()));
                }
            })
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn weeks_end_with_the_day_and_runs_are_counted() {
        let end = Date::new(2027, 1, 6);
        let weeks = weeks_to(end, 3);
        assert_eq!((weeks[0][0], weeks[2].len(), weeks[2][2]), (Date::new(2026, 12, 21), 3, end));
        let day = |d| Date::new(2027, 1, d);
        let days: BTreeMap<_, _> = [(day(1), 2), (day(2), 1), (day(3), 4), (day(5), 1), (day(9), 3)].into();
        assert_eq!(streaks(&days, end), (1, 3));
        assert_eq!(streaks(&days, day(8)), (0, 3));
    }
}
