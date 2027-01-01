use super::key_paint::{CapTone, housing, own_icon, plate_shadow, round, slot_shadow};
use super::push_button::{PushButton, PushSize};
use crate::Theme;
use crate::colour::hex;
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, ElementId, SharedString, Window, div, px};
use gpui_base::transition;
use std::rc::Rc;

/// How loud the sounds of the controls are.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Volume {
    Off,
    Low,
    #[default]
    Normal,
    Loud,
}
const STEPS: [(Volume, &str, f32); 3] = [(Volume::Low, "Low", 12.), (Volume::Normal, "Normal", 20.), (Volume::Loud, "Loud", 28.)];

/// The control for the sound of the controls: one key turns it on and off, three bars set how loud. The crate plays no
/// sound itself: your app keeps the choice and heeds it.
#[derive(IntoElement)]
pub struct SoundKey {
    id: ElementId,
    label: SharedString,
    volume: Volume,
    words: bool,
    on_change: Option<super::base::Give<Volume>>,
}
impl SoundKey {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), label: "Click sounds".into(), volume: Volume::Normal, words: true, on_change: None }
    }
    /// What the group is called when it is read aloud.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
    pub fn volume(mut self, volume: Volume) -> Self {
        self.volume = volume;
        self
    }
    /// Without "Sound on" in the key.
    pub fn hide_words(mut self) -> Self {
        self.words = false;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Volume, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for SoundKey {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let on = self.volume != Volume::Off;
        // Turned off and on again, it is as loud as it was.
        let last = window.use_keyed_state((self.id.clone(), "last"), cx, |_, _| Volume::Normal);
        if on && *last.read(cx) != self.volume {
            let volume = self.volume;
            last.update(cx, |l, _| *l = volume);
        }
        let at = STEPS.iter().position(|s| s.0 == self.volume);
        let stop = at.unwrap_or(1);
        let then = self.on_change.clone();
        let toggle = then.clone();
        let icon = if on { own_icon!("volume") } else { own_icon!("volume-off") };
        let mut key = PushButton::new((self.id.clone(), "key"), if on { "Sound on" } else { "Turn sound on" })
            .size(PushSize::Small)
            .tone(if on { CapTone::Teal } else { CapTone::Cream })
            .icon(icon)
            .pressed(on)
            .on_click(move |window, cx| {
                let next = if on { Volume::Off } else { *last.read(cx) };
                if let Some(then) = &toggle {
                    then(&next, window, cx)
                }
            });
        if !self.words {
            key = key.square();
        }
        let ids: Vec<ElementId> = STEPS.iter().map(|s| (self.id.clone(), s.1).into()).collect();
        let focuses: Vec<_> = ids.iter().map(|id| focus_of(id, window, cx)).collect();
        let bars: Vec<_> = STEPS
            .iter()
            .enumerate()
            .map(|(i, &(volume, label, high))| {
                let lit = at.is_some_and(|at| i <= at);
                let light = transition((ids[i].clone(), "lit"), if lit { 1_f32 } else { 0. }, t.fast(), window, cx);
                let (focus, ringed) = &focuses[i];
                let (choose, key) = (then.clone(), then.clone());
                let around: Vec<_> = focuses.iter().map(|f| f.0.clone()).collect();
                div()
                    .id(ids[i].clone())
                    .role(gpui::Role::RadioButton)
                    .aria_label(label)
                    .aria_toggled(if at == Some(i) { gpui::Toggled::True } else { gpui::Toggled::False })
                    .track_focus(&focus.clone().tab_stop(i == stop))
                    .relative()
                    .flex()
                    .items_end()
                    .w(px(16.))
                    .h(px(36.))
                    .cursor_pointer()
                    .on_click(move |_, window, cx| {
                        if let Some(then) = &choose {
                            then(&volume, window, cx)
                        }
                    })
                    .on_key_down(move |e, window, cx| {
                        let to = match e.keystroke.key.as_str() {
                            "right" | "up" => stop + 1,
                            "left" | "down" => stop.wrapping_sub(1),
                            _ => return,
                        };
                        let Some(next) = STEPS.get(to) else { return };
                        cx.stop_propagation();
                        around[to].focus(window, cx);
                        if let Some(then) = &key {
                            then(&next.0, window, cx)
                        }
                    })
                    .child(
                        div()
                            .relative()
                            .w(px(14.))
                            .h(px(high))
                            .rounded(px(3.))
                            .bg(h.slot)
                            .shadow(slot_shadow())
                            .child(div().absolute().inset(px(2.)).rounded(px(2.)).bg(hex(0x58c08a)).opacity(light)),
                    )
                    .when(*ringed, |d| d.child(ring(&t, px(4.), px(1.))))
            })
            .collect();
        div()
            .id(self.id)
            .role(gpui::Role::Group)
            .aria_label(self.label)
            .flex()
            .flex_none()
            .items_center()
            .gap(px(12.))
            .py(px(8.))
            .pl(px(8.))
            .pr(px(14.))
            .rounded(round(&t, 1.2, 4., 14.))
            .bg(h.body)
            .shadow(plate_shadow(&t, &h))
            .child(div().flex().when(self.words, |d| d.min_w(px(132.))).child(key))
            .child(div().flex().items_end().gap(px(4.)).h(px(36.)).children(bars))
    }
}
