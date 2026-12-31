use crate::colour::{between, faded, mix, shadow};
use crate::skin::{Skin as _, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, SharedString, Window, div, px};
use gpui_base::transition;
use std::rc::Rc;

type Change = Rc<dyn Fn(&bool, &mut Window, &mut App)>;

/// On or off at once, without a save button. You keep the value: `on_change` says what it should become.
#[derive(IntoElement)]
pub struct Switch {
    id: ElementId,
    on: bool,
    label: SharedString,
    silent: bool,
    disabled: bool,
    on_change: Option<Change>,
}
impl Switch {
    /// The words stand behind the switch, and pressing them turns it too.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), on: false, label: label.into(), silent: false, disabled: false, on_change: None }
    }
    pub fn on(mut self, on: bool) -> Self {
        self.on = on;
        self
    }
    /// Without the words on the screen. They are still read aloud.
    pub fn hide_label(mut self) -> Self {
        self.silent = true;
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
impl RenderOnce for Switch {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let ringed = focus.is_focused(window) && window.last_input_was_keyboard();
        let to = if self.on { 1_f32 } else { 0. };
        let colour = transition((self.id.clone(), "colour"), to, t.fast(), window, cx);
        let way = transition((self.id.clone(), "way"), to, t.slow(), window, cx);

        let (height, width) = (m.h_sm * 0.75, m.h_sm * 1.32);
        let inner = height - (s.bw_control + px(2.)) * 2.;
        let off = |colour| if self.disabled { faded(colour, 0.5, c.card) } else { colour };
        let track = div()
            .relative()
            .flex_none()
            .h(height)
            .w(width)
            .p(px(2.))
            .rounded(s.r_bar)
            .line(s.bw_control, off(mix(c.input, c.primary, colour)))
            .bg(off(mix(mix(c.card, c.input, 0.82), c.primary, colour)))
            .child(
                div()
                    .relative()
                    .left(between(px(0.), m.h_sm * 0.57, way))
                    .size(inner)
                    .rounded(s.r_bar)
                    .bg(off(mix(c.card, c.primary_foreground, colour)))
                    .shadow(vec![shadow(0., 1., 2., 0., gpui::black().opacity(0.25), false)]),
            )
            .when(ringed, |d| d.child(ring(&t, s.r_bar, px(2.) + s.bw_control)));

        gpui_base::Switch::new(self.id)
            .track_focus(&focus)
            .checked(self.on)
            .disabled(self.disabled)
            .accessibility_label(self.label.clone())
            .flex()
            .items_center()
            .gap(px(10.))
            .text_size(m.fs_control)
            .map(|d| if self.disabled { d.cursor_not_allowed() } else { d.cursor_pointer() })
            .when_some(self.on_change, |d, then| d.on_change(move |on, _, window, cx| then(&on, window, cx)))
            .child(track)
            .when(!self.silent, |d| {
                let words = div().font_weight(FontWeight::MEDIUM).child(self.label);
                d.child(if self.disabled { words.opacity(0.6) } else { words })
            })
    }
}
