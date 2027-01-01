//! The keys pressed and typed on. Used by `parts.rs` only.
use super::keys::{Enclosed, Filtered, Loud, Mains, Pumps, Release, Removal, Shown, Stock, Urgency};
use super::{Maker, is};
use gpui::prelude::*;
use gpui::{Context, SharedString, Task, Window, div};
use paradise_gpui::{GuardButton, PullCord, PushButton, Volume};

/// Counts what the buttons called.
#[derive(Default)]
struct Calls {
    guard: usize,
    push: usize,
    pull: usize,
}
impl Render for Calls {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (guard, push, pull) = (cx.entity(), cx.entity(), cx.entity());
        div()
            .flex()
            .gap_4()
            .child(GuardButton::new("guard", "Cancel the order").on_confirm(move |_, cx| {
                guard.update(cx, |c, _| c.guard += 1)
            }))
            .child(PushButton::new("push", "Send").work(move |_, cx| {
                push.update(cx, |c, _| c.push += 1);
                Task::ready(true)
            }))
            .child(PullCord::new("pull", "Fetch").on_pull(move |_, cx| {
                pull.update(cx, |c, _| c.pull += 1);
                Task::ready(true)
            }))
    }
}

pub fn shoot(m: &mut Maker) {
    macro_rules! after {
        ($name:literal, $size:expr, $view:expr, $act:expr) => {
            m.part(concat!("work-", $name), $size, |_, cx| cx.new(|_| $view), $act)
        };
    }
    // Tab comes to the cover first: the button under it cannot be reached while it is shut.
    let calls = after!("guard-shut", (760., 240.), Calls::default(), |s| {
        s.keys("tab enter");
        s.settle(12);
    });
    is("opening the cover does nothing else", m.cx.update(|cx| (calls.read(cx).guard, calls.read(cx).push)), (0, 0));
    let calls = after!("guard", (760., 240.), Calls::default(), |s| {
        s.keys("tab enter");
        s.settle(12);
        s.keys("shift-tab enter");
        s.settle(8);
    });
    is("under the open cover the button works", m.cx.update(|cx| calls.read(cx).guard), 1);
    let calls = after!("calls", (760., 240.), Calls::default(), |s| {
        s.keys("tab tab enter");
        s.settle(8);
        s.keys("tab enter");
        s.settle(12);
    });
    is("Enter starts the work and pulls the cord", m.cx.update(|cx| (calls.read(cx).push, calls.read(cx).pull)), (1, 1));
    let removal = after!("hold-tap", (256., 112.), Removal { deleted: 0 }, |s| {
        s.press(100., 56.);
        s.settle(6);
    });
    is("a tap does not delete", m.cx.update(|cx| removal.read(cx).deleted), 0);
    let removal = after!("hold", (256., 112.), Removal { deleted: 0 }, |s| {
        s.over(100., 56.);
        s.down(100., 56.);
        s.settle(40);
        s.up(100., 56.);
    });
    is("held long enough it deletes once", m.cx.update(|cx| removal.read(cx).deleted), 1);
    let shown = after!("key-bank", (396., 112.), Shown { show: vec!["open".into()] }, |s| {
        s.keys("tab right right enter");
        s.settle(8);
    });
    is("right and Enter press the third key in", m.cx.update(|cx| shown.read(cx).show.clone()), vec![SharedString::from("sent")]);
    let pills = after!("magnetic-pill", (520., 104.), Filtered { on: [false; 4] }, |s| {
        s.keys("tab enter tab enter");
        s.settle(8);
    });
    is("Enter catches a pill", m.cx.update(|cx| pills.read(cx).on), [true, true, false, false]);
    let boxes = after!("press-checkbox", (260., 156.), Enclosed { certificate: true, list: false }, |s| {
        s.keys("tab enter tab enter");
        s.settle(8);
    });
    is("Enter turns both keys", m.cx.update(|cx| (boxes.read(cx).certificate, boxes.read(cx).list)), (false, true));
    let mains = after!("rocker-switch", (576., 168.), Mains { line: true, night: false }, |s| {
        s.keys("tab space");
        s.settle(8);
    });
    is("space rocks the switch", m.cx.update(|cx| mains.read(cx).line), false);
    let pumps = after!("toggle-switch-3d", (300., 168.), Pumps { pump: true, alarm: false }, |s| {
        s.keys("tab tab space");
        s.settle(8);
    });
    is("space pushes the switch over", m.cx.update(|cx| (pumps.read(cx).pump, pumps.read(cx).alarm)), (true, true));
    let sound = after!("sound-key", (336., 116.), Loud { volume: Volume::Loud }, |s| {
        s.keys("tab enter");
        s.settle(8);
    });
    is("the key turns the sound off", m.cx.update(|cx| sound.read(cx).volume), Volume::Off);
    let sound = after!("sound-key-bars", (336., 116.), Loud { volume: Volume::Normal }, |s| {
        s.keys("tab tab right");
        s.settle(8);
    });
    is("right is louder", m.cx.update(|cx| sound.read(cx).volume), Volume::Loud);
    let release = after!("slide-unlock", (396., 140.), Release { released: 0 }, |s| {
        s.keys("tab enter");
        s.settle(10);
    });
    is("Enter releases the order", m.cx.update(|cx| release.read(cx).released), 1);
    let stock = after!("spring-tabs", (420., 108.), Stock { group: "pipes".into() }, |s| {
        s.keys("tab right right");
        s.settle(12);
    });
    is("right goes to the next tab", m.cx.update(|cx| stock.read(cx).group.to_string()), "valves".into());
    let urgency = after!("throttle-lever", (220., 300.), Urgency { priority: "normal".into() }, |s| {
        s.keys("tab up");
        s.settle(12);
    });
    is("up goes a notch up", m.cx.update(|cx| urgency.read(cx).priority.to_string()), "soon".into());
}
