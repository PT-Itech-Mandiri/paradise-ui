use super::base::{Give, Then, figures, pressable};
use crate::skin::ring;
use crate::{Button, ButtonSize, ButtonVariant, Date, Empty, Icon, Pagination, Theme, page_rows};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// One thing to be told about.
#[derive(Clone)]
pub struct Notice {
    pub id: SharedString,
    pub title: SharedString,
    pub text: Option<SharedString>,
    pub date: Date,
    /// Hour and minute.
    pub time: (u8, u8),
    pub read: bool,
    pub icon: Option<Icon>,
}
impl Notice {
    pub fn new(id: impl Into<SharedString>, title: impl Into<SharedString>, date: Date, time: (u8, u8)) -> Self {
        Self { id: id.into(), title: title.into(), text: None, date, time, read: false, icon: None }
    }
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    pub fn read(mut self) -> Self {
        self.read = true;
        self
    }
}
/// "Today", "Yesterday", or the day with as much as is needed to know which.
pub fn day_name(day: Date, now: Date) -> String {
    match now.number() - day.number() {
        0 => "Today".into(),
        1 => "Yesterday".into(),
        _ if day.year == now.year => day.long().rsplit_once(' ').map_or_else(|| day.long(), |(d, _)| d.to_string()),
        _ => format!("{} {} {}", day.day, day.month_name(), day.year),
    }
}
/// What happened, newest first, by day. A press on a line opens it and marks it read; the dot at its end only marks. You keep
/// the notices.
#[derive(IntoElement)]
pub struct NotificationList {
    id: ElementId,
    items: Vec<Notice>,
    size: usize,
    now: Option<Date>,
    on_change: Option<Give<Vec<Notice>>>,
    on_open: Option<Give<Notice>>,
}
impl NotificationList {
    pub fn new(id: impl Into<ElementId>, items: impl IntoIterator<Item = Notice>) -> Self {
        Self { id: id.into(), items: items.into_iter().collect(), size: 10, now: None, on_change: None, on_open: None }
    }
    /// Lines to a page.
    pub fn size(mut self, size: usize) -> Self {
        self.size = size.max(1);
        self
    }
    /// What counts as today.
    pub fn now(mut self, now: Date) -> Self {
        self.now = Some(now);
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Vec<Notice>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
    pub fn on_open(mut self, then: impl Fn(&Notice, &mut Window, &mut App) + 'static) -> Self {
        self.on_open = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for NotificationList {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let items = Rc::new(self.items);
        let mut sorted: Vec<&Notice> = items.iter().collect();
        sorted.sort_by_key(|n| std::cmp::Reverse((n.date, n.time)));
        let total = sorted.len();
        let page = window.use_keyed_state((self.id.clone(), "page"), cx, |_, _| 1_usize);
        let now_page = (*page.read(cx)).clamp(1, total.div_ceil(self.size).max(1));
        let unread = items.iter().filter(|n| !n.read).count();
        let today = self.now.unwrap_or_else(Date::today);
        let on_change = self.on_change;
        // The list with some of them marked.
        let mark = {
            let (items, then) = (items.clone(), on_change.clone());
            Rc::new(move |id: Option<&SharedString>, read: bool, window: &mut Window, cx: &mut App| {
                let mut next = (*items).clone();
                for n in next.iter_mut().filter(|n| id.is_none_or(|id| n.id == *id)) {
                    n.read = read;
                }
                if let Some(then) = &then {
                    then(&next, window, cx)
                }
            })
        };
        let all = mark.clone();
        let head = div()
            .flex()
            .flex_wrap()
            .items_center()
            .justify_between()
            .gap(px(8.))
            .child(div().text_size(m.fs_small).font_weight(FontWeight::SEMIBOLD).child(if unread > 0 {
                format!("{unread} unread")
            } else {
                "All read".into()
            }))
            .child(
                Button::new((self.id.clone(), "all"), "Mark all as read")
                    .variant(ButtonVariant::Ghost)
                    .size(ButtonSize::Small)
                    .icon(Icon::Checks)
                    .disabled(unread == 0)
                    .on_click(move |_, window, cx| all(None, true, window, cx)),
            );
        let mut groups: Vec<(Date, Vec<&Notice>)> = vec![];
        for n in sorted[page_rows(now_page, total, self.size)].iter() {
            match groups.last_mut() {
                Some((day, list)) if *day == n.date => list.push(n),
                _ => groups.push((n.date, vec![n])),
            }
        }
        let on_open = self.on_open;
        let groups: Vec<_> = groups
            .into_iter()
            .map(|(day, list)| {
                let count = list.len();
                let lines: Vec<_> = list
                    .into_iter()
                    .enumerate()
                    .map(|(i, n)| {
                        let (mark_open, mark_dot) = (mark.clone(), mark.clone());
                        let (open, one) = (on_open.clone(), n.clone());
                        let press: Then = Rc::new(move |window, cx| {
                            if !one.read {
                                mark_open(Some(&one.id), true, window, cx);
                            }
                            if let Some(open) = &open {
                                open(&one, window, cx)
                            }
                        });
                        let key: ElementId = (self.id.clone(), n.id.clone()).into();
                        let unread = if n.read { "" } else { "Unread " };
                        let label = format!("{unread}{}, {:02}:{:02}", n.title, n.time.0, n.time.1);
                        let (row, ringed) = pressable(&key, label, false, Some(press), window, cx);
                        let over = c.accent;
                        let row = row
                            .relative()
                            .flex_1()
                            .min_w_0()
                            .gap(px(12.))
                            .px(px(12.))
                            .py(px(8.))
                            .when(!n.read, |d| d.bg(c.accent))
                            .hover(move |d| d.bg(over))
                            .children(n.icon.clone().map(|icon| icon.size(px(20.)).colour(c.muted_foreground)))
                            .child(
                                div()
                                    .flex()
                                    .flex_col()
                                    .flex_1()
                                    .min_w_0()
                                    .items_start()
                                    .line_height(m.fs_control * 1.4)
                                    .child(div().max_w_full().truncate().font_weight(FontWeight::SEMIBOLD).child(n.title.clone()))
                                    .children(n.text.clone().map(|text| {
                                        div()
                                            .max_w_full()
                                            .truncate()
                                            .text_size(m.fs_small)
                                            .text_color(c.muted_foreground)
                                            .child(text)
                                    })),
                            )
                            .child(
                                figures(div())
                                    .flex_none()
                                    .text_size(m.fs_small)
                                    .text_color(c.muted_foreground)
                                    .child(format!("{:02}:{:02}", n.time.0, n.time.1)),
                            )
                            .when(ringed, |d| d.child(ring(&t, px(0.), px(-2.))));
                        let (id, read) = (n.id.clone(), n.read);
                        let words = format!("Mark {} as {}", n.title, if read { "unread" } else { "read" });
                        let mark_id: ElementId = (ElementId::from((self.id.clone(), "mark")), n.id.clone()).into();
                        let turn: Then = Rc::new(move |window, cx| mark_dot(Some(&id), !read, window, cx));
                        let (dot, ringed) = pressable(&mark_id, words, false, Some(turn), window, cx);
                        let (icon, ink) =
                            if read { (Icon::Circle, c.muted_foreground) } else { (Icon::CircleFilled, c.link) };
                        let dot = dot
                            .relative()
                            .flex_none()
                            .justify_center()
                            .size(m.h_sm)
                            .rounded(s.r_control)
                            .hover(move |d| d.bg(over))
                            .child(icon.size(px(10.)).colour(ink))
                            .when(ringed, |d| d.child(ring(&t, s.r_control, px(0.))));
                        div()
                            .flex()
                            .items_center()
                            .gap(px(4.))
                            .pr(px(6.))
                            .when(i + 1 < count, |d| d.border_b_1().border_color(c.border))
                            .child(row)
                            .child(dot)
                    })
                    .collect();
                div()
                    .flex()
                    .flex_col()
                    .gap(px(6.))
                    .child(
                        div()
                            .text_size(m.fs_small)
                            .font_weight(FontWeight::SEMIBOLD)
                            .text_color(c.muted_foreground)
                            .child(day_name(day, today)),
                    )
                    .child(
                        div()
                            .overflow_hidden()
                            .rounded(s.r_field)
                            .border_1()
                            .border_color(c.edge)
                            .bg(c.card)
                            .text_color(c.card_foreground)
                            .children(lines),
                    )
            })
            .collect();
        let pages = (total > self.size).then(|| {
            Pagination::new((self.id.clone(), "pages"), now_page, total, self.size)
                .noun("notifications")
                .on_page(move |to, _, cx| {
                    page.update(cx, |p, cx| {
                        *p = to;
                        cx.notify();
                    })
                })
        });
        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label("Notifications")
            .flex()
            .flex_col()
            .gap(px(12.))
            .w_full()
            .min_w_0()
            .text_size(m.fs_control)
            .child(head)
            .when(total == 0, |d| d.child(Empty::new("Nothing new").text("New notices show up here.")))
            .children(groups)
            .children(pages)
    }
}
#[cfg(test)]
mod tests {
    use super::day_name;
    use crate::Date;
    #[test]
    fn days_are_called_by_how_far_they_are() {
        let now = Date::new(2027, 1, 1);
        assert_eq!(day_name(now, now), "Today");
        assert_eq!(day_name(Date::new(2026, 12, 31), now), "Yesterday");
        assert_eq!(day_name(Date::new(2026, 12, 25), now), "25 December 2026");
        assert_eq!(day_name(Date::new(2027, 1, 4), Date::new(2027, 2, 1)), "Monday, 4 January");
    }
}
