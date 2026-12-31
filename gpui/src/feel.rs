use crate::colour::toned;
use crate::theme::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, Entity, Hsla, MouseButton, Pixels, Size, Window, size};
use gpui_base::{ElementExt as _, transition};

#[derive(Default)]
struct Hand {
    over: bool,
    down: bool,
    size: Size<Pixels>,
}
/// What the hand does to a control: how far it is hovered and how far it is pressed, from 0 to 1 and moving in between.
pub(crate) struct Feel {
    pub hover: f32,
    pub press: f32,
    size: Size<Pixels>,
    hand: Entity<Hand>,
    live: bool,
}
impl Feel {
    pub fn of(id: &ElementId, live: bool, t: &Theme, window: &mut Window, cx: &mut App) -> Self {
        let hand = window.use_keyed_state((id.clone(), "hand"), cx, |_, _| Hand::default());
        let (over, down, size) = {
            let h = hand.read(cx);
            (live && h.over, live && h.down, h.size)
        };
        let mut go = |name: &'static str, on: bool, how| {
            transition((id.clone(), name), if on { 1_f32 } else { 0. }, how, window, cx)
        };
        // Down at once, up a little slower.
        let press = go("down", down, if down { t.press() } else { t.fast() });
        Self { hover: go("over", over, t.fast()), press, size, hand, live }
    }
    /// A colour while the control is pressed: a little darker, all of it.
    pub fn tone(&self, colour: Hsla, t: &Theme) -> Hsla {
        toned(colour, 1. - (1. - t.shape.press_tone) * self.press)
    }
    /// How much smaller the ground of a control is drawn on each side while it is pressed. The letters keep their size.
    pub fn sink(&self, t: &Theme) -> Size<Pixels> {
        let by = (1. - t.shape.press_scale) * self.press / 2.;
        size(self.size.width * by, self.size.height * by)
    }
    /// Listens to the pointer and to the space bar, which presses a control down until it is let go.
    pub fn wire<E: StatefulInteractiveElement + ParentElement>(&self, el: E) -> E {
        let set = |change: fn(&mut Hand)| {
            let hand = self.hand.clone();
            move |_: &mut Window, cx: &mut App| {
                hand.update(cx, |h, cx| {
                    let was = (h.over, h.down);
                    change(h);
                    if was != (h.over, h.down) {
                        cx.notify();
                    }
                })
            }
        };
        let measure = {
            let hand = self.hand.clone();
            // Only kept for the next press, so there is no need to draw again.
            move |b: gpui::Bounds<Pixels>, _: &mut Window, cx: &mut App| hand.update(cx, |h, _| h.size = b.size)
        };
        let el = el.on_prepaint(measure);
        if !self.live {
            return el;
        }
        let (enter, leave) = (set(|h| h.over = true), set(|h| h.over = false));
        let (press, up, out) = (set(|h| h.down = true), set(|h| h.down = false), set(|h| h.down = false));
        let (key, key_up) = (set(|h| h.down = true), set(|h| h.down = false));
        el.on_hover(move |over, window, cx| if *over { enter(window, cx) } else { leave(window, cx) })
            .on_mouse_down(MouseButton::Left, move |_, window, cx| press(window, cx))
            .on_mouse_up(MouseButton::Left, move |_, window, cx| up(window, cx))
            .on_mouse_up_out(MouseButton::Left, move |_, window, cx| out(window, cx))
            .on_key_down(move |e, window, cx| {
                if e.keystroke.key == "space" {
                    key(window, cx)
                }
            })
            .on_key_up(move |e, window, cx| {
                if e.keystroke.key == "space" {
                    key_up(window, cx)
                }
            })
    }
}
