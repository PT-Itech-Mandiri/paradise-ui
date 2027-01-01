use super::show_kit::{Paint, bounds_of, housing};
use crate::colour::{hex, mix};
use crate::motion::{hold, since, spring};
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Hsla, Role, SharedString, Window, div, px};
use gpui_base::ElementExt as _;
use std::rc::Rc;
use std::time::Duration;

type Give = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;
/// How long the way to the paper and down onto it takes.
const HIT: Duration = Duration::from_millis(330);

/// One stamp: its value, what stands on it and what it leaves on the paper.
#[derive(Clone)]
pub struct StampOption {
    value: SharedString,
    label: SharedString,
    mark: SharedString,
    tone: Paint,
}
impl StampOption {
    /// `label` is on the stamp ("Approve"), `mark` on the paper ("Approved").
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>, mark: impl Into<SharedString>) -> Self {
        Self { value: value.into(), label: label.into(), mark: mark.into(), tone: Paint::Navy }
    }
    pub fn tone(mut self, tone: Paint) -> Self {
        self.tone = tone;
        self
    }
}
/// Yes or no as it is done at a desk: stamps on their rest and a field on the paper. The stamp comes down on the field and
/// leaves its mark, with who and when. Another one replaces it. You keep the value.
#[derive(IntoElement)]
pub struct StampPad {
    id: ElementId,
    label: SharedString,
    options: Vec<StampOption>,
    value: Option<SharedString>,
    by: Option<SharedString>,
    on: Option<SharedString>,
    empty: SharedString,
    disabled: bool,
    on_change: Option<Give>,
}
impl StampPad {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, options: Vec<StampOption>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            options,
            value: None,
            by: None,
            on: None,
            empty: "Not decided yet".into(),
            disabled: false,
            on_change: None,
        }
    }
    pub fn value(mut self, value: Option<SharedString>) -> Self {
        self.value = value;
        self
    }
    /// Who stamps, under the mark.
    pub fn by(mut self, by: impl Into<SharedString>) -> Self {
        self.by = Some(by.into());
        self
    }
    /// The day, under the mark.
    pub fn on(mut self, on: impl Into<SharedString>) -> Self {
        self.on = Some(on.into());
        self
    }
    pub fn empty(mut self, empty: impl Into<SharedString>) -> Self {
        self.empty = empty.into();
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
/// Which stamp is on its way, and how often one was taken.
#[derive(Default)]
struct Flight {
    stamp: Option<usize>,
    count: usize,
    shown: Option<SharedString>,
}
/// Ink on paper: a little darker than the paint, and lighter on a dark page.
fn ink(tone: Paint, t: &Theme) -> Hsla {
    match (tone, t.dark) {
        (Paint::Red, false) => hex(0xb3141c),
        (Paint::Red, true) => hex(0xff8a85),
        (Paint::Teal, false) => hex(0x1b625f),
        (Paint::Teal, true) => hex(0x6ccbc2),
        (Paint::Navy, false) => hex(0x22426f),
        (Paint::Navy, true) => hex(0x9bbeec),
        _ => t.colours.card_foreground,
    }
}
impl RenderOnce for StampPad {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, s) = (&t.colours, &t.shape);
        let h = housing(&t);
        let (field, keep_field) = bounds_of((self.id.clone(), "field"), window, cx);
        let flight = window.use_keyed_state((self.id.clone(), "flight"), cx, |_, _| Flight::default());
        if flight.read(cx).count == 0 {
            let value = self.value.clone();
            flight.update(cx, |f, _| f.shown = value);
        }
        let (flying, count) = {
            let f = flight.read(cx);
            (f.stamp, f.count)
        };
        let calm = cx.reduce_motion();
        let mut passed = HIT;
        if flying.is_some() && !calm {
            passed = since((self.id.clone(), "hit"), count, HIT, window, cx);
        }
        // Down on the paper: the mark is there, and the stamp goes home.
        if flying.is_some() && passed >= HIT {
            let value = self.value.clone();
            flight.update(cx, |f, cx| {
                (f.stamp, f.shown) = (None, value);
                cx.notify();
            });
            hold(ElementId::from((self.id.clone(), "jolt")), 1., 0., window, cx);
        }
        let flying = flight.read(cx).stamp;
        // Nothing was taken and the value changed from outside.
        if flying.is_none() && flight.read(cx).shown != self.value {
            let value = self.value.clone();
            flight.update(cx, |f, _| f.shown = value);
        }
        let shown = flight.read(cx).shown.clone();
        let shown = shown.and_then(|v| self.options.iter().find(|o| o.value == v).cloned());
        let jolt = spring((self.id.clone(), "jolt"), 0_f32, 900., 0.02, window, cx);
        let chosen = self.value.as_ref().and_then(|v| self.options.iter().position(|o| o.value == *v));
        let focuses: Vec<_> = (0..self.options.len())
            .map(|i| focus_of(&ElementId::from((ElementId::from((self.id.clone(), "stamp")), format!("{i}"))), window, cx))
            .collect();
        let handles: Rc<Vec<gpui::FocusHandle>> = Rc::new(focuses.iter().map(|f| f.0.clone()).collect());
        let foot: Vec<&str> = [self.by.as_deref(), self.on.as_deref()].into_iter().flatten().collect();
        let foot = foot.join(", ");
        let mark = shown.as_ref().map(|o| {
            let ink = ink(o.tone, &t);
            let word = o.mark.to_uppercase();
            let size = (190. / word.chars().count().max(6) as f32).min(23.);
            div()
                .w(px(190.))
                .h(px(74.))
                .p(px(3.))
                .border(px(3.5))
                .border_color(ink)
                .rounded(px(7.))
                .text_color(ink)
                .child(
                    div()
                        .size_full()
                        .flex()
                        .flex_col()
                        .items_center()
                        .justify_center()
                        .border_1()
                        .border_color(ink)
                        .rounded(px(3.5))
                        .child(div().text_size(px(size)).line_height(px(size * 1.2)).font_weight(FontWeight::EXTRA_BOLD).child(word))
                        .when(!foot.is_empty(), |d| {
                            d.child(div().text_size(px(10.5)).font_weight(FontWeight::BOLD).child(foot.clone()))
                        }),
                )
        });
        let paper = div()
            .relative()
            .top(px(jolt * 3.))
            .rounded(px(3.))
            .bg(c.card)
            .text_color(c.card_foreground)
            .px(px(16.))
            .pt(px(12.))
            .pb(px(16.))
            .shadow(vec![crate::colour::shadow(0., 1., 3., 0., gpui::black().opacity(0.22), false)])
            .child(div().text_size(px(14.)).font_weight(FontWeight::BOLD).child(self.label.clone()))
            .child(
                div()
                    .mt(px(10.))
                    .h(px(86.))
                    .flex()
                    .items_center()
                    .justify_center()
                    .rounded(px(3.))
                    .border(px(1.5))
                    .border_dashed()
                    .border_color(c.input)
                    .on_prepaint(keep_field)
                    .map(|d| match mark {
                        Some(mark) => d.child(mark),
                        None => d.child(
                            div().text_size(px(12.)).font_weight(FontWeight::MEDIUM).text_color(c.muted_foreground).child(self.empty),
                        ),
                    }),
            );
        let n = self.options.len();
        let disabled = self.disabled;
        let stamps: Vec<_> = self
            .options
            .into_iter()
            .enumerate()
            .map(|(i, o)| {
                let key = |name: &'static str| ElementId::from((ElementId::from((self.id.clone(), name)), format!("{i}")));
                let (focus, ringed) = focuses[i].clone();
                let (at, keep) = bounds_of(key("home"), window, cx);
                let going = flying == Some(i);
                let go = spring(key("go"), if going { 1_f32 } else { 0. }, 340., 0.005, window, cx);
                // Up while it travels, down hard on the paper.
                let up = spring(
                    key("up"),
                    if going && passed < HIT - Duration::from_millis(90) { 1_f32 } else if !going && go > 0.03 { 0.8 } else { 0. },
                    if going { 900. } else { 420. },
                    0.01,
                    window,
                    cx,
                );
                let cap = o.tone.colour(&t);
                let dim = mix(cap, gpui::black(), 0.08);
                let wall = mix(cap, gpui::black(), 0.3);
                // From its rest to the middle of the field.
                let to = (
                    f32::from(field.center().x - at.center().x),
                    f32::from(field.center().y - (at.top() + at.size.height)) + 18. + 30.,
                );
                let body = div()
                    .absolute()
                    .left(px(7. + to.0 * go))
                    .bottom(px(30. - to.1 * go + up * 26.))
                    .w(px(82.))
                    .flex()
                    .flex_col()
                    .items_center()
                    .child(div().h(px(30.)).w(px(42.)).rounded_t(px(18.)).rounded_b(px(14.)).bg(cap).border_b_6().border_color(dim))
                    .child(div().mt(px(-5.)).h(px(13.)).w(px(18.)).bg(wall))
                    .child(div().h(px(21.)).w(px(82.)).rounded_t(px(5.)).bg(cap))
                    .child(div().h(px(7.)).w(px(82.)).bg(wall))
                    .child(div().h(px(4.)).w(px(76.)).rounded_b(px(2.)).bg(hex(0x2b2927)));
                let shade = div()
                    .absolute()
                    .left(px(12. + to.0 * go + up * 6.))
                    .bottom(px(30. - to.1 * go - up * 5.))
                    .w(px(72.))
                    .h(px(12.))
                    .rounded(px(6.))
                    .bg(gpui::black().opacity((if t.dark { 0.45 } else { 0.22 }) * (1. - up * 0.45)));
                let value = o.value.clone();
                let pick: Rc<dyn Fn(&mut Window, &mut App)> = {
                    let (then, flight) = (self.on_change.clone(), flight.clone());
                    let was = self.value.clone();
                    Rc::new(move |window, cx| {
                        if disabled || was.as_ref() == Some(&value) {
                            return;
                        }
                        let calm = cx.reduce_motion();
                        flight.update(cx, |f, cx| {
                            f.count += 1;
                            f.stamp = Some(i);
                            if calm {
                                (f.stamp, f.shown) = (None, Some(value.clone()));
                            }
                            cx.notify();
                        });
                        if let Some(then) = &then {
                            then(&value, window, cx)
                        }
                    })
                };
                let keys = pick.clone();
                let all = handles.clone();
                div()
                    .id(key("rest"))
                    .role(Role::RadioButton)
                    .aria_label(o.label.clone())
                    .aria_toggled(if chosen == Some(i) { gpui::Toggled::True } else { gpui::Toggled::False })
                    .relative()
                    .flex()
                    .flex_col()
                    .items_center()
                    .justify_end()
                    .h(px(104.))
                    .w(px(96.))
                    .rounded(px(10.))
                    .on_prepaint(keep)
                    .map(|d| {
                        if disabled {
                            d.opacity(0.5).cursor_not_allowed()
                        } else {
                            d.cursor_pointer().track_focus(&focus.tab_stop(chosen.map_or(i == 0, |at| at == i)))
                        }
                    })
                    // The dent it rests in.
                    .child(div().absolute().left(px(4.)).right(px(4.)).bottom(px(25.)).h(px(12.)).rounded(px(4.)).bg(h.slot))
                    .child(shade)
                    .child(body)
                    .child(div().text_size(px(13.)).line_height(px(20.)).font_weight(FontWeight::BOLD).child(o.label))
                    .when(ringed, |d| d.child(ring(&t, px(10.), px(2.))))
                    .on_click(move |e, window, cx| {
                        if let gpui::ClickEvent::Mouse(_) = e {
                            pick(window, cx)
                        }
                    })
                    .on_key_down(move |e, window, cx| {
                        let to = match e.keystroke.key.as_str() {
                            "enter" | "space" => {
                                cx.stop_propagation();
                                return keys(window, cx);
                            }
                            "right" | "down" => (i + 1).min(n - 1),
                            "left" | "up" => i.saturating_sub(1),
                            "home" => 0,
                            "end" => n - 1,
                            _ => return,
                        };
                        cx.stop_propagation();
                        all[to].focus(window, cx)
                    })
            })
            .collect();
        // The stamp in the air lies over the paper: the row is drawn after it.
        div()
            .id(self.id)
            .role(Role::RadioGroup)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .gap(px(12.))
            .p(px(16.))
            .rounded((s.r_control * 1.2).min(px(14.)).max(px(4.)))
            .bg(h.body)
            .shadow(vec![crate::colour::shadow(0., 4., 10., 0., gpui::black().opacity(if t.dark { 0.4 } else { 0.12 }), false)])
            .min_w(px(264.))
            .child(paper)
            .child(div().flex().justify_center().gap(px(16.)).children(stamps))
    }
}
