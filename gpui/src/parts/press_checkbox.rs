use super::key_paint::{CapTone, Paint, Press, housing, round, slot_shadow, tick};
use crate::Theme;
use crate::colour::shadow;
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, SharedString, Window, div, px};
use gpui_base::transition;
use std::rc::Rc;

/// A key in a socket. It goes in when it is chosen and stays in, and the tick is drawn on it. You keep the value.
#[derive(IntoElement)]
pub struct PressCheckbox {
    id: ElementId,
    label: SharedString,
    tone: CapTone,
    on: bool,
    disabled: bool,
    on_change: Option<super::base::Give<bool>>,
}
impl PressCheckbox {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), tone: CapTone::Teal, on: false, disabled: false, on_change: None }
    }
    pub fn tone(mut self, tone: CapTone) -> Self {
        self.tone = tone;
        self
    }
    pub fn on(mut self, on: bool) -> Self {
        self.on = on;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for PressCheckbox {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let press = Press::of(&self.id, window, cx);
        let at = press.at(&self.id, if self.on { 0.6 } else { 0. }, window, cx);
        let painted = transition((self.id.clone(), "paint"), if self.on { 1_f32 } else { 0. }, t.fast(), window, cx);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let (cream, tone) = (CapTone::Cream.paint(&t), self.tone.paint(&t));
        let (socket, inner) = (round(&t, 1., 4., 10.), px((f32::from(t.shape.r_control) - 2.).clamp(2., 8.)));
        let top = |p: &Paint| {
            div()
                .absolute()
                .inset_0()
                .rounded(inner)
                .bg(p.cap)
                .shadow(vec![shadow(0., 1., 0., 0., p.rim, true), shadow(0., 7., 0., 0., p.wall, false)])
        };
        let mark = tick(self.id.clone(), self.on, 20., tone.on, &t, window, cx);
        let key = div()
            .absolute()
            .left_0()
            .right_0()
            .top(px(at * 6.))
            .h(px(25.))
            .child(top(&cream))
            .child(top(&tone).flex().items_center().justify_center().opacity(painted).child(mark));
        let socket_box = div()
            .relative()
            .flex_none()
            .w(px(34.))
            .h(px(36.))
            .rounded(socket)
            .bg(h.slot)
            .shadow(slot_shadow())
            // What goes below the edge of the socket is out of sight.
            .child(div().absolute().left(px(3.)).right(px(3.)).top(px(2.)).bottom(px(3.)).overflow_hidden().child(key))
            .when(ringed, |d| d.child(ring(&t, socket, px(3.))));
        let live = !self.disabled;
        let to = !self.on;
        let row = gpui_base::Button::new(self.id.clone())
            .track_focus(&focus)
            .accessibility_label(self.label.clone())
            .disabled(self.disabled)
            .aria_toggled(if self.on { gpui::Toggled::True } else { gpui::Toggled::False })
            .when_some(self.on_change.filter(|_| live), |d, then| d.on_click(move |_, window, cx| then(&to, window, cx)))
            .flex()
            .flex_none()
            .items_center()
            .gap(px(12.))
            .min_h(px(44.))
            .text_size(t.metrics.fs_control)
            .font_weight(FontWeight::SEMIBOLD)
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .when(live, |d| d.cursor_pointer())
            .child(socket_box)
            .child(self.label);
        press.wire(row, live)
    }
}
