use super::base::figures;
use super::month_calendar::EventTone;
use crate::date::Date;
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, Bounds, ElementId, Empty, FontWeight, MouseButton, Pixels, Point, Role, ScrollHandle, SharedString, Window, div, point, px};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// Days before the first task and after the last one.
const AIR: i64 = 7;
/// Something that takes some days. The last day counts, so a task of one day ends where it starts.
#[derive(Clone, Debug, PartialEq)]
pub struct Task {
    pub id: SharedString,
    pub name: SharedString,
    pub start: Date,
    pub end: Date,
    pub tone: EventTone,
}
impl Task {
    pub fn new(id: impl Into<SharedString>, name: impl Into<SharedString>, start: Date, end: Date) -> Self {
        Self { id: id.into(), name: name.into(), start, end, tone: EventTone::default() }
    }
    pub fn tone(mut self, tone: EventTone) -> Self {
        self.tone = tone;
        self
    }
    /// The same task so many days later.
    pub fn moved(&self, days: i64) -> Self {
        Self { start: self.start.add_days(days), end: self.end.add_days(days), ..self.clone() }
    }
}
/// The first and the last day shown.
fn range(tasks: &[Task], today: Date) -> (Date, Date) {
    let from = tasks.iter().map(|t| t.start).min().unwrap_or(today);
    let to = tasks.iter().map(|t| t.end.max(t.start)).max().unwrap_or(today);
    (from.add_days(-AIR), to.add_days(AIR))
}
fn span(t: &Task) -> String {
    let day = |d: Date| format!("{} {}", d.day, &d.month_name()[..3]);
    format!("{} to {} {}", day(t.start), day(t.end), t.end.year)
}
#[derive(Clone)]
struct Carried {
    part: ElementId,
    id: SharedString,
}
struct Kept {
    from: Date,
    to: Date,
    track: Bounds<Pixels>,
    scroll: ScrollHandle,
}
type Change = Rc<dyn Fn(&Vec<Task>, &mut Window, &mut App)>;
/// Tasks over days. A bar is moved by dragging it, or with the arrows a day and with Page Up and Page Down a week. The names
/// stay while the days scroll. You keep the tasks.
#[derive(IntoElement)]
pub struct Gantt {
    id: ElementId,
    label: SharedString,
    tasks: Vec<Task>,
    day: Pixels,
    today: Option<Date>,
    names: Pixels,
    on_change: Option<Change>,
}
impl Gantt {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, tasks: impl IntoIterator<Item = Task>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            tasks: tasks.into_iter().collect(),
            day: px(32.),
            today: None,
            names: px(176.),
            on_change: None,
        }
    }
    /// How wide one day is.
    pub fn day_width(mut self, wide: Pixels) -> Self {
        self.day = wide.max(px(8.));
        self
    }
    pub fn names_width(mut self, wide: Pixels) -> Self {
        self.names = wide;
        self
    }
    pub fn today(mut self, today: Date) -> Self {
        self.today = Some(today);
        self
    }
    /// Without it nothing can be moved.
    pub fn on_change(mut self, then: impl Fn(&Vec<Task>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
const ROW: f32 = 44.;
impl RenderOnce for Gantt {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let now = self.today.unwrap_or_else(Date::today);
        let wanted = range(&self.tasks, now);
        let day = self.day;
        let kept = window.use_keyed_state((self.id.clone(), "kept"), cx, |_, _| Kept {
            from: wanted.0,
            to: wanted.1,
            track: Bounds::default(),
            scroll: ScrollHandle::new(),
        });
        // It only grows. A bar moved to the edge makes more room and does not pull the others along.
        kept.update(cx, |k, _| {
            if wanted.0 < k.from {
                let more = (k.from.number() - wanted.0.number()) as f32;
                let at: Point<Pixels> = k.scroll.offset();
                k.scroll.set_offset(point(at.x - day * more, at.y));
                k.from = wanted.0;
            }
            k.to = k.to.max(wanted.1);
        });
        let (from, to, scroll) = {
            let k = kept.read(cx);
            (k.from, k.to, k.scroll.clone())
        };
        let count = (to.number() - from.number() + 1) as usize;
        let today_at = now.number() - from.number();
        let tasks = Rc::new(self.tasks);
        let move_to = {
            let (tasks, then) = (tasks.clone(), self.on_change.clone());
            Rc::new(move |id: &SharedString, days: i64, window: &mut Window, cx: &mut App| {
                if days == 0 {
                    return;
                }
                let next = tasks.iter().map(|t| if t.id == *id { t.moved(days) } else { t.clone() }).collect();
                if let Some(then) = &then {
                    then(&next, window, cx)
                }
            })
        };
        let movable = self.on_change.is_some();
        let dates = div().flex().h(px(40.)).border_b_1().border_color(c.border).children((0..count).map(|i| {
            let d = from.add_days(i as i64);
            figures(div())
                .flex()
                .flex_col()
                .flex_none()
                .items_center()
                .justify_center()
                .w(day)
                .h_full()
                .text_size(px(11.))
                .line_height(px(14.))
                .text_color(c.muted_foreground)
                .when(d.weekday() >= 5, |x| x.bg(c.muted))
                .when(i as i64 == today_at, |x| x.font_weight(FontWeight::EXTRA_BOLD).text_color(c.link))
                .child(div().h(px(14.)).whitespace_nowrap().when(i == 0 || d.day == 1, |x| x.child(d.month_name()[..3].to_string())))
                .child(d.day.to_string())
        }));
        let bars: Vec<_> = tasks
            .iter()
            .enumerate()
            .map(|(row, task)| {
                let left = day * (task.start.number() - from.number()) as f32;
                let long = (task.end.number() - task.start.number() + 1).max(1) as f32;
                let (ground, ink, line) = task.tone.colours(&t);
                let key: ElementId = (self.id.clone(), task.id.clone()).into();
                let (focus, ringed) = focus_of(&key, window, cx);
                let (keys, id) = (move_to.clone(), task.id.clone());
                let carried = Carried { part: self.id.clone(), id: task.id.clone() };
                let bar = div()
                    .id(key)
                    .role(Role::Button)
                    .aria_label(SharedString::from(format!("{}, {}", task.name, span(task))))
                    .track_focus(&focus.tab_stop(true))
                    .absolute()
                    .top(px(6.))
                    .left(left)
                    .w(day * long)
                    .h(px(ROW - 12.))
                    .flex()
                    .items_center()
                    .px(px(8.))
                    .overflow_hidden()
                    .rounded(s.r_item)
                    .border_1()
                    .border_color(line)
                    .bg(ground)
                    .text_color(ink)
                    .text_size(m.fs_small)
                    .font_weight(FontWeight::SEMIBOLD)
                    .child(div().truncate().child(task.name.clone()))
                    .when(ringed, |d| d.child(ring(&t, s.r_item, px(0.))))
                    .when(movable, |d| {
                        d.cursor_grab()
                            .on_mouse_down(MouseButton::Left, |_, window, _| window.prevent_default())
                            .on_drag(carried, |_, _, _, cx| cx.new(|_| Empty))
                            .on_key_down(move |e, window, cx| {
                                let days = match e.keystroke.key.as_str() {
                                    "left" => -1,
                                    "right" => 1,
                                    "pageup" => -7,
                                    "pagedown" => 7,
                                    _ => return,
                                };
                                cx.stop_propagation();
                                keys(&id, days, window, cx)
                            })
                    });
                div()
                    .relative()
                    .h(px(ROW))
                    .w(day * count as f32)
                    .when(row > 0, |d| d.border_t_1().border_color(c.border))
                    .when(today_at >= 0 && (today_at as usize) < count, |d| {
                        d.child(
                            div().absolute().top_0().bottom_0().left(day * (today_at as f32 + 0.5) - px(1.)).w(px(2.)).bg(c.link),
                        )
                    })
                    .child(bar)
            })
            .collect();
        let names = div()
            .flex()
            .flex_col()
            .flex_none()
            .w(self.names)
            .border_r_1()
            .border_color(c.border)
            .child(div().h(px(40.)).border_b_1().border_color(c.border))
            .children(tasks.iter().enumerate().map(|(row, task)| {
                div()
                    .flex()
                    .items_center()
                    .h(px(ROW))
                    .px(px(12.))
                    .when(row > 0, |d| d.border_t_1().border_color(c.border))
                    .child(div().truncate().child(task.name.clone()))
            }));
        let (drag_tasks, drag_kept, drag_part, drag_move) = (tasks.clone(), kept.clone(), self.id.clone(), move_to.clone());
        let measure = kept.clone();
        let track = div()
            .relative()
            .flex()
            .flex_col()
            .flex_none()
            .child(dates)
            .children(bars)
            .on_prepaint(move |b, window, cx| {
                // Today is in sight at the start. The room to scroll is known only once it has been drawn.
                let first = measure.update(cx, |k, _| {
                    let first = k.track.size.width == px(0.);
                    k.track = b;
                    first.then(|| (k.scroll.clone(), (now.number() - k.from.number() - 2).max(0)))
                });
                if let Some((scroll, at)) = first {
                    let measure = measure.clone();
                    window.on_next_frame(move |_, cx| {
                        scroll.set_offset(point(-day * at as f32, px(0.)));
                        measure.update(cx, |_, cx| cx.notify())
                    });
                }
            })
            .on_drag_move::<Carried>(move |e, window, cx| {
                let drag = e.drag(cx).clone();
                if drag.part != drag_part {
                    return;
                }
                let (left, from) = {
                    let k = drag_kept.read(cx);
                    (k.track.left(), k.from)
                };
                let Some(task) = drag_tasks.iter().find(|t| t.id == drag.id) else { return };
                let long = (task.end.number() - task.start.number() + 1).max(1) as f32;
                // It is carried by its middle.
                let at = (e.event.position.x - left - day * (long / 2.)) / day;
                let days = from.number() + at.round() as i64 - task.start.number();
                drag_move(&drag.id, days, window, cx)
            });
        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label)
            .flex()
            .w_full()
            .min_w_0()
            .overflow_hidden()
            .rounded(s.r_field)
            .border_1()
            .border_color(c.edge)
            .bg(c.card)
            .text_color(c.card_foreground)
            .text_size(m.fs_control)
            .child(names)
            .child(div().id("days").flex_1().min_w_0().overflow_x_scroll().track_scroll(&scroll).child(track))
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn a_week_of_air_round_the_tasks() {
        let task = Task::new("a", "A", Date::new(2027, 1, 4), Date::new(2027, 1, 6));
        let today = Date::new(2027, 3, 1);
        assert_eq!(range(std::slice::from_ref(&task), today), (Date::new(2026, 12, 28), Date::new(2027, 1, 13)));
        assert_eq!(range(&[], today).0, Date::new(2027, 2, 22));
        assert_eq!(span(&task.moved(30)), "3 Feb to 5 Feb 2027");
    }
}
