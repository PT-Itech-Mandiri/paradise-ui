use super::key_paint::{CapTone, Press, cap_shadow, housing, round, slot_shadow};
use crate::Theme;
use crate::icon::Icon;
use crate::motion::spring;
use crate::skin::focus_of;
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, SharedString, Window, black, div, px};
use gpui_base::transition;
use std::rc::Rc;

/// How far in a key stays that is caught, of its whole depth.
const CAUGHT: f32 = 0.64;
const DEPTH: f32 = 7.;
const HIGH: f32 = 40.;

/// One key of a [`KeyBank`].
pub struct BankKey {
    value: SharedString,
    label: SharedString,
    icon: Option<Icon>,
    icon_only: bool,
    disabled: bool,
}
impl BankKey {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self { value: value.into(), label: label.into(), icon: None, icon_only: false, disabled: false }
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    /// Only the icon. The label is still read aloud.
    pub fn icon_only(mut self) -> Self {
        self.icon_only = true;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// Keys side by side in one slot. As a choice of one they are locked to each other, as on an old radio: the one that goes
/// in throws the other out. With `multiple` every key is caught and let out by itself. You keep the value.
#[derive(IntoElement)]
pub struct KeyBank {
    id: ElementId,
    label: SharedString,
    keys: Vec<BankKey>,
    value: Vec<SharedString>,
    multiple: bool,
    tone: CapTone,
    disabled: bool,
    on_change: Option<super::base::Give<Vec<SharedString>>>,
}
/// What the keys in are after a press on `key`. A bank of one never stands empty.
fn pressed(value: &[SharedString], key: &SharedString, multiple: bool) -> Vec<SharedString> {
    if !multiple {
        return vec![key.clone()];
    }
    let mut next = value.to_vec();
    match next.iter().position(|v| v == key) {
        Some(at) => drop(next.remove(at)),
        None => next.push(key.clone()),
    }
    next
}
impl KeyBank {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            keys: vec![],
            value: vec![],
            multiple: false,
            tone: CapTone::Red,
            disabled: false,
            on_change: None,
        }
    }
    pub fn key(mut self, key: BankKey) -> Self {
        self.keys.push(key);
        self
    }
    /// The keys that are in.
    pub fn value(mut self, value: impl IntoIterator<Item = SharedString>) -> Self {
        self.value = value.into_iter().collect();
        self
    }
    pub fn multiple(mut self) -> Self {
        self.multiple = true;
        self
    }
    /// The colour of the lamp in a key.
    pub fn tone(mut self, tone: CapTone) -> Self {
        self.tone = tone;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Vec<SharedString>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for KeyBank {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let cream = CapTone::Cream.paint(&t);
        let lamp = self.tone.paint(&t);
        let ids: Vec<ElementId> = self.keys.iter().map(|k| (self.id.clone(), k.value.clone()).into()).collect();
        let focuses: Vec<_> = ids.iter().map(|id| focus_of(id, window, cx)).collect();
        // One stop for Tab: the first key that is in, and the arrows go on from there.
        let stop = self.keys.iter().position(|k| self.value.contains(&k.value)).unwrap_or(0);
        let corner = round(&t, 0.85, 3., 9.);
        let count = self.keys.len();
        let keys: Vec<_> = self
            .keys
            .into_iter()
            .enumerate()
            .map(|(i, key)| {
                let id = ids[i].clone();
                let on = self.value.contains(&key.value);
                let off = self.disabled || key.disabled;
                let press = Press::of(&id, window, cx);
                let (to, stiffness) = if press.down { (1., 1400.) } else { (if on { CAUGHT } else { 0. }, 620.) };
                let at = spring((id.clone(), "key"), to, stiffness, 0.005, window, cx);
                let lit = transition((id.clone(), "lamp"), if on { 1_f32 } else { 0. }, t.fast(), window, cx);
                let (focus, ringed) = &focuses[i];
                let bar = || div().absolute().top_0().h_full().w(px(16.)).rounded_full();
                let top = div()
                    .relative()
                    .top(px(DEPTH * at))
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .gap(px(8.))
                    .h(px(HIGH))
                    .px(px(14.))
                    .rounded(corner)
                    .bg(cream.cap)
                    .text_color(cream.on)
                    .shadow(cap_shadow(&cream, DEPTH))
                    .child(
                        div()
                            .absolute()
                            .left(px(10.))
                            .right(px(10.))
                            .top(px(5.))
                            .h(px(3.))
                            .flex()
                            .justify_center()
                            .child(bar().bg(black().opacity(0.22)))
                            .child(bar().bg(lamp.cap).opacity(lit)),
                    )
                    .when_some(key.icon, |d, icon| d.child(icon.size(px(18.))))
                    .when(!key.icon_only, |d| {
                        d.child(div().pt(px(4.)).whitespace_nowrap().opacity(if on { 1. } else { 0.85 }).child(key.label.clone()))
                    });
                let (then, value, multiple, mine) =
                    (self.on_change.clone(), self.value.clone(), self.multiple, key.value.clone());
                let around: Vec<_> = focuses.iter().map(|f| f.0.clone()).collect();
                let button = gpui_base::Button::new(id.clone())
                    .track_focus(focus)
                    .tab_stop(i == stop)
                    .accessibility_label(key.label.clone())
                    .disabled(off)
                    .aria_toggled(if on { gpui::Toggled::True } else { gpui::Toggled::False })
                    .when_some(then.filter(|_| !off), |d, then| {
                        d.on_click(move |_, window, cx| {
                            let next = pressed(&value, &mine, multiple);
                            if next != value {
                                then(&next, window, cx)
                            }
                        })
                    })
                    .relative()
                    .flex()
                    .flex_col()
                    .items_stretch()
                    .justify_start()
                    .flex_1()
                    .h(px(HIGH + DEPTH))
                    .overflow_hidden()
                    .rounded(corner)
                    .text_size(px(13.))
                    .line_height(px(16.))
                    .font_weight(FontWeight::BOLD)
                    .when(off, |d| d.opacity(0.45).cursor_not_allowed())
                    .when(!off, |d| d.cursor_pointer())
                    .on_key_down(move |e, window, cx| {
                        let to = match e.keystroke.key.as_str() {
                            "left" | "up" => (i + count - 1) % count,
                            "right" | "down" => (i + 1) % count,
                            "home" => 0,
                            "end" => count - 1,
                            _ => return,
                        };
                        cx.stop_propagation();
                        around[to].focus(window, cx)
                    })
                    .child(top)
                    // Laid over the key: a border would take room and push the wall out under the tray.
                    .when(*ringed, |d| {
                        d.child(div().absolute().inset_0().rounded(corner).border_2().border_color(t.colours.ring))
                    });
                press.wire(button, !off)
            })
            .collect();
        div()
            .id(self.id)
            .role(gpui::Role::Group)
            .aria_label(self.label)
            .flex()
            .flex_none()
            .gap(px(2.))
            .p(px(4.))
            .pb_0()
            .rounded(round(&t, 1.2, 4., 13.))
            .bg(h.slot)
            .shadow(slot_shadow())
            .when(self.disabled, |d| d.opacity(0.5))
            .children(keys)
    }
}
#[cfg(test)]
mod tests {
    use super::pressed;
    #[test]
    fn a_bank_of_one_never_stands_empty() {
        let value = vec!["open".into()];
        assert_eq!(pressed(&value, &"open".into(), false), value);
        assert_eq!(pressed(&value, &"sent".into(), false), vec![gpui::SharedString::from("sent")]);
        assert!(pressed(&value, &"open".into(), true).is_empty());
    }
}
