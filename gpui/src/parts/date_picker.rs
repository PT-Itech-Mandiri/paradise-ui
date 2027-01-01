use super::base::{Give, figures};
use super::calendar::range_after;
use crate::date::Date;
use crate::float::{Open, Place, float, sheet};
use crate::feel::Feel;
use crate::colour::mix;
use crate::skin::{Skin as _, focus_of, inside, ring};
use crate::{Button, ButtonSize, ButtonVariant, Calendar, Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, SharedString, Window, div, px};
use std::rc::Rc;

/// A day, or a range of days, picked from a calendar that opens under the field. You keep the value.
#[derive(IntoElement)]
pub struct DatePicker {
    id: ElementId,
    label: SharedString,
    value: Option<(Date, Option<Date>)>,
    ranged: bool,
    today: Date,
    placeholder: Option<SharedString>,
    disabled: bool,
    invalid: bool,
    off: Option<Rc<dyn Fn(Date) -> bool>>,
    on_change: Option<Give<Option<(Date, Option<Date>)>>>,
}
impl DatePicker {
    /// `label` says which day is asked for. It is read aloud and not shown.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            value: None,
            ranged: false,
            today: Date::today(),
            placeholder: None,
            disabled: false,
            invalid: false,
            off: None,
            on_change: None,
        }
    }
    pub fn value(mut self, day: Option<Date>) -> Self {
        self.value = day.map(|d| (d, None));
        self
    }
    /// From and to, with the ranges people ask for most beside the days.
    pub fn range(mut self, range: Option<(Date, Option<Date>)>) -> Self {
        (self.value, self.ranged) = (range, true);
        self
    }
    pub fn today(mut self, today: Date) -> Self {
        self.today = today;
        self
    }
    pub fn placeholder(mut self, words: impl Into<SharedString>) -> Self {
        self.placeholder = Some(words.into());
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
    pub fn disabled_days(mut self, off: impl Fn(Date) -> bool + 'static) -> Self {
        self.off = Some(Rc::new(off));
        self
    }
    /// The first of the pair is the day, or where the range starts. `None` clears it.
    pub fn on_change(mut self, then: impl Fn(&Option<(Date, Option<Date>)>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for DatePicker {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let state = Open::of(&self.id, window, cx);
        let open = state.read(cx).open;
        let feel = Feel::of(&self.id, !self.disabled, &t, window, cx);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let words = self.value.map(|(from, to)| match to {
            Some(to) => format!("{} – {}", from.short(), to.short()),
            None if self.ranged => format!("{} – …", from.short()),
            None => from.short(),
        });
        let placeholder = self.placeholder.unwrap_or_else(|| {
            if self.ranged { "Choose dates".into() } else { "Choose a date".into() }
        });
        let line = if self.invalid {
            c.destructive
        } else if open {
            c.foreground.opacity(0.7)
        } else {
            mix(c.input, c.foreground.opacity(0.7), feel.hover)
        };
        let toggle = {
            let state = state.clone();
            move |window: &mut Window, cx: &mut App| state.update(cx, |s, cx| s.toggle(window, cx))
        };
        let field = figures(
            gpui_base::Button::new(self.id.clone())
                .track_focus(&focus)
                .disabled(self.disabled)
                .accessibility_label(format!("{}: {}", self.label, words.as_deref().unwrap_or(&placeholder))),
        )
        .relative()
        .flex()
        .items_center()
        .justify_start()
        .gap(px(8.))
        .w_full()
        .h(m.h_md)
        .px(m.pad_field)
        .rounded(s.r_field)
        .lines(&s.bw_field, line)
        .bg(s.pick)
        .shadow(inside(&s.sh_pick, s.bw_field.top))
        .text_size(m.fs_control)
        .line_height(m.fs_control * 1.43)
        .map(|d| if self.disabled { d.opacity(0.5).cursor_not_allowed() } else { d.cursor_pointer() })
        .when(!self.disabled, |d| d.on_click(move |_, window, cx| toggle(window, cx)))
        .child(Icon::Calendar.colour(c.muted_foreground))
        .child(
            div()
                .truncate()
                .when(words.is_none(), |d| d.text_color(c.muted_foreground))
                .child(words.map_or(placeholder, SharedString::from)),
        )
        .when(ringed, |d| d.child(ring(&t, s.r_field, px(2.))));
        let (value, ranged, today, off, then) = (self.value, self.ranged, self.today, self.off, self.on_change);
        let (look, here) = (t.clone(), state.clone());
        let calendar_id: ElementId = (self.id.clone(), "days").into();
        let popup = float((self.id.clone(), "calendar").into(), &state, field, Place::Below, px(6.), &t, window, cx, move |_, _| {
            let (t, state) = (look, here);
            let c = &t.colours;
            let give = {
                let then = then.clone();
                move |v: Option<(Date, Option<Date>)>, window: &mut Window, cx: &mut App| {
                    if let Some(then) = &then {
                        then(&v, window, cx)
                    }
                }
            };
            let pick = give.clone();
            let shut = state.clone();
            let mut calendar = Calendar::new(calendar_id).today(today).on_choose(move |day, window, cx| {
                if ranged {
                    return pick(Some(range_after(value, *day)), window, cx);
                }
                pick(Some((*day, None)), window, cx);
                shut.update(cx, |s, cx| s.hide(window, cx));
            });
            calendar = if ranged { calendar.range(value) } else { calendar.chosen(value.map(|v| v.0)) };
            if let Some(off) = off {
                calendar = calendar.disabled_days(move |d| off(d));
            }
            let presets = ranged.then(|| {
                let one = |id: &'static str, name: &'static str, days: i64| {
                    let give = give.clone();
                    Button::new(id, name).variant(ButtonVariant::Ghost).size(ButtonSize::Small).on_click(move |_, window, cx| {
                        give(Some((today.add_days(1 - days), Some(today))), window, cx)
                    })
                };
                let clear = give.clone();
                div()
                    .flex()
                    .flex_col()
                    .items_start()
                    .gap(px(4.))
                    .pr(px(12.))
                    .border_r_1()
                    .border_color(c.border)
                    .child(one("week", "Last 7 days", 7))
                    .child(one("month", "Last 30 days", 30))
                    .child(one("quarter", "Last 90 days", 90))
                    .child(div().flex_1())
                    .child(
                        Button::new("clear", "Clear")
                            .variant(ButtonVariant::Ghost)
                            .size(ButtonSize::Small)
                            .disabled(value.is_none())
                            .on_click(move |_, window, cx| clear(None, window, cx)),
                    )
            });
            sheet(&t).id("sheet").flex().gap(px(12.)).p(px(12.)).children(presets).child(calendar)
        });
        div().w_full().child(feel.wire(div().id("field").w_full().child(popup)))
    }
}
