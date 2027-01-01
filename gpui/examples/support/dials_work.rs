//! The dials pressed and typed on. Used by `parts.rs` only.
use super::dials::*;
use super::{Maker, is};
use gpui::prelude::*;

pub fn shoot(m: &mut Maker) {
    macro_rules! work {
        ($name:expr, $size:expr, $view:expr, $act:expr, |$v:ident| $read:expr) => {{
            let view = m.part(concat!("work-", $name), $size, |_, cx| cx.new($view), $act);
            m.cx.update(|cx| {
                let $v = view.read(cx);
                $read
            })
        }};
    }
    let open = work!("ball-valve", (320., 300.), |_| Valve { open: false }, |s| s.keys("tab enter"), |v| v.open);
    is("Enter opens the valve", open, true);
    let open = work!("ball-valve-hand", (320., 300.), |_| Valve { open: true }, |s| s.press(160., 120.), |v| v.open);
    is("a press shuts it", open, false);
    let jobs = work!("breaker-panel", (488., 340.), |_| Jobs::new(), |s| s.keys("tab tab tab enter"), |v| {
        (v.all, v.list[1].on, v.list[1].tripped.is_some())
    });
    is("a press on a tripped one puts it off and resets it", jobs, (true, false, false));
    let percent = work!("bubble-slider", (432., 150.), |_| Discount { percent: 35. }, |s| s.keys("tab right right pageup"), |v| {
        v.percent
    });
    is("arrows go a step, Page Up ten", percent, 47.);
    let percent = work!("bubble-slider-hand", (432., 150.), |_| Discount { percent: 35. }, |s| s.press(216., 91.), |v| v.percent);
    is("a press in the middle goes to the middle", percent, 50.);
    let out = work!("code-lock", (260., 260.), |_| Release { released: false }, |s| s.keys("tab 1 1 1 1"), |v| v.released);
    is("a wrong code stays shut", out, false);
    let out = work!("code-lock-right", (260., 260.), |_| Release { released: false }, |s| s.keys("tab 2 4 6 8"), |v| v.released);
    is("the right code opens", out, true);
    let at = work!("drum-picker", (372., 250.), |_| Delivery { at: vec![2, 9, 2] }, |s| s.keys("tab t h tab up tab end"), |v| {
        v.at.clone()
    });
    is("letters, arrows and End turn the drums", at, vec![3, 10, 3]);
    let bar = work!("pressure-gauge", (240., 240.), |_| Line { bar: 7.5 }, |s| s.keys("tab right"), |v| v.bar);
    is("right raises the pressure half a bar", bar, 8.);
    let range = work!("range-faders", (496., 250.), |_| Price { range: (300., 1200.) }, |s| s.keys("tab end"), |v| v.range);
    is("the lower fader pushes the upper one along", range, (2000., 2000.));
    let bar = work!("ratchet-dial", (224., 224.), |_| Valved { bar: 6. }, |s| s.keys("tab pageup"), |v| v.bar);
    is("Page Up turns three notches", bar, 9.);
    let count = work!("roll-stepper", (320., 110.), |_| Pipes { count: 36 }, |s| s.keys("tab enter tab up"), |v| v.count);
    is("the key takes one away and the arrow adds one", count, 36);
    let days = work!("rotary-knob", (224., 276.), |_| Stock { days: 14. }, |s| s.keys("tab left home right"), |v| v.days);
    is("the keys turn the knob", days, 1.);
    let at = work!("stepper", (624., 160.), |_| Checkout { at: 1 }, |s| s.keys("tab enter"), |v| v.at);
    is("a step that is done can be gone back to", at, 0);
    let today = work!("list-row", (496., 270.), |_| Today { late: true, opened: "" }, |s| s.keys("tab tab enter"), |v| {
        (v.opened, v.late)
    });
    is("Enter opens a line", today, ("SO-1043", true));
    let gate = work!("shutter-dialog", (620., 460.), Gate::new, |s| {
        s.keys("tab enter");
        s.settle(12);
    }, |v| v.door.clone());
    is("the door comes down", m.cx.update(|cx| gate.read(cx).is_open()), true);
    let gate = work!("shutter-dialog-escape", (620., 460.), Gate::new, |s| {
        s.keys("tab enter");
        s.settle(12);
        s.keys("escape");
        s.settle(8);
    }, |v| v.door.clone());
    is("Escape lifts it", m.cx.update(|cx| gate.read(cx).is_open()), false);
    let at = work!("dock", (480., 200.), |_| Places { at: 0 }, |s| s.keys("tab right right enter"), |v| v.at);
    is("arrows go along the dock", at, 2);
}
