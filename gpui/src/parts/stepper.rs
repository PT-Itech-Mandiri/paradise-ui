use super::base::{Give, figures, pressable};
use crate::skin::{Skin as _, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px, relative};
use gpui_base::transition;
use std::rc::Rc;

/// Where someone is in a task with a fixed order.
#[derive(IntoElement)]
pub struct Stepper {
    id: ElementId,
    steps: Vec<(SharedString, Option<SharedString>)>,
    current: usize,
    on_step: Option<Give<usize>>,
}
impl Stepper {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), steps: vec![], current: 0, on_step: None }
    }
    pub fn step(mut self, label: impl Into<SharedString>) -> Self {
        self.steps.push((label.into(), None));
        self
    }
    /// A step with a few words under its name.
    pub fn step_note(mut self, label: impl Into<SharedString>, note: impl Into<SharedString>) -> Self {
        self.steps.push((label.into(), Some(note.into())));
        self
    }
    /// Counted from 0. As many as there are steps means all are done.
    pub fn current(mut self, current: usize) -> Self {
        self.current = current;
        self
    }
    /// Lets people go back to a step that is done.
    pub fn on_step(mut self, then: impl Fn(&usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_step = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Stepper {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let size = m.h_sm * 0.92;
        let count = self.steps.len();
        let corner = s.r_control.max(s.r_check);
        let mut row = div().id(self.id.clone()).role(Role::List).flex().w_full().items_start();
        for (i, (label, note)) in self.steps.into_iter().enumerate() {
            let (done, now) = (i < self.current, i == self.current);
            let id: ElementId = (self.id.clone(), format!("step-{i}")).into();
            let pop = transition((id.clone(), "done"), if done { 1_f32 } else { 0. }, t.mark(), window, cx);
            // The mark comes out of nothing, the number too.
            let grown = if done { pop } else { 1. - pop };
            let (line, ground, ink) = if done {
                (c.primary, c.primary, c.primary_foreground)
            } else if now {
                (c.link, c.card, c.link)
            } else {
                (c.input, c.card, c.muted_foreground)
            };
            let mark = figures(
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .size(size)
                    .rounded(corner)
                    .line(px(2.), line)
                    .bg(ground)
                    .text_color(ink)
                    .text_size(m.fs_small)
                    .font_weight(FontWeight::BOLD),
            );
            let mark = if done {
                mark.child(Icon::Check.size(px(16.) * (0.4 + 0.6 * grown)).colour(ink))
            } else {
                mark.child((i + 1).to_string())
            };
            let words = div()
                .flex()
                .flex_col()
                .min_w_0()
                .pt((size - m.fs_control * 1.25) / 2.)
                .line_height(m.fs_control * 1.25)
                .child(
                    div()
                        .font_weight(FontWeight::SEMIBOLD)
                        .text_size(m.fs_control)
                        .when(!now && !done, |d| d.text_color(c.muted_foreground))
                        .child(label.clone()),
                )
                .children(note.map(|note| div().text_size(m.fs_small).text_color(c.muted_foreground).child(note)));
            let face = |d: gpui::Div| d.flex().min_w_0().items_start().gap(px(10.)).child(mark).child(words);
            let item = match (done, &self.on_step) {
                (true, Some(then)) => {
                    let then = then.clone();
                    let (button, ringed) = pressable(
                        &id,
                        format!("{label}, done"),
                        false,
                        Some(Rc::new(move |window: &mut Window, cx: &mut App| then(&i, window, cx))),
                        window,
                        cx,
                    );
                    let link = c.link;
                    button
                        .relative()
                        .items_start()
                        .rounded(s.r_item)
                        .hover(move |d| d.text_color(link))
                        .child(face(div()))
                        .when(ringed, |d| d.child(ring(&t, s.r_item, px(2.))))
                        .into_any_element()
                }
                _ => face(div()).into_any_element(),
            };
            let joined = i + 1 < count;
            row = row.child(
                div()
                    .id((id.clone(), "item"))
                    .role(Role::ListItem)
                    .aria_label(if now { SharedString::from(format!("{label}, current step")) } else { label })
                    .flex()
                    .min_w_0()
                    .items_start()
                    .when(joined, |d| d.flex_1())
                    .child(div().flex_none().child(item))
                    .when(joined, |d| {
                        let full = transition((id.clone(), "line"), if done { 1_f32 } else { 0. }, t.glide(), window, cx);
                        d.child(
                            div()
                                .mx(px(12.))
                                .mt(size / 2. - px(1.))
                                .h(px(2.))
                                .min_w(px(16.))
                                .flex_1()
                                .overflow_hidden()
                                .rounded_full()
                                .bg(c.border)
                                .child(div().h_full().w(relative(full.clamp(0., 1.))).bg(c.primary)),
                        )
                    }),
            );
        }
        row
    }
}
