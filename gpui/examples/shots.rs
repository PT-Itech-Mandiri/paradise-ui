//! Pictures of the parts without a screen, drawn by GPUI's own renderer: `cargo run --example shots -- <folder> <style,style|all>`.
//! On Linux a software Vulkan driver is enough: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json
#[path = "support/board.rs"]
mod board;

use board::Board;
use gpui::prelude::*;
use gpui::{
    AnyWindowHandle, Entity, Focusable as _, HeadlessAppContext, KeyUpEvent, Keystroke, Modifiers, MouseButton, MouseDownEvent, MouseMoveEvent,
    MouseUpEvent, Pixels, PlatformInput, Point, point, px, size,
};
use paradise_gpui::{self as ui, Look, Mode, StyleId};
use std::sync::Arc;
use std::time::Duration;

struct Shots {
    cx: HeadlessAppContext,
    window: AnyWindowHandle,
    to: String,
}
impl Shots {
    /// Lets everything that moves come to rest, frame by frame.
    fn settle(&mut self, frames: usize) {
        for _ in 0..frames {
            self.cx
                .update_window(self.window, |_, window, cx| {
                    window.simulate_next_frame(cx);
                    window.refresh();
                })
                .expect("the window");
            self.cx.run_until_parked();
            self.cx.advance_clock(Duration::from_millis(40));
        }
    }
    fn send(&mut self, event: PlatformInput) {
        self.cx
            .update_window(self.window, |_, window, cx| {
                window.dispatch_event(event, cx);
            })
            .expect("the window");
        self.cx.run_until_parked();
    }
    fn over(&mut self, position: Point<Pixels>) {
        self.send(PlatformInput::MouseMove(MouseMoveEvent { position, ..Default::default() }));
    }
    fn down(&mut self, position: Point<Pixels>) {
        self.send(PlatformInput::MouseDown(MouseDownEvent {
            position,
            button: MouseButton::Left,
            modifiers: Modifiers::default(),
            click_count: 1,
            first_mouse: false,
        }));
    }
    fn up(&mut self, position: Point<Pixels>) {
        self.send(PlatformInput::MouseUp(MouseUpEvent {
            position,
            button: MouseButton::Left,
            modifiers: Modifiers::default(),
            click_count: 1,
        }));
    }
    /// Down and up again: a control is pressed when the key comes up.
    fn keys(&mut self, keys: &'static str) {
        for key in keys.split(' ') {
            let key = Keystroke::parse(key).expect("a key");
            self.cx
                .update_window(self.window, |_, window, cx| window.dispatch_keystroke(key.clone(), cx))
                .expect("the window");
            self.cx.run_until_parked();
            self.send(PlatformInput::KeyUp(KeyUpEvent { keystroke: key }));
        }
    }
    fn save(&mut self, name: &str) {
        let picture = self.cx.capture_screenshot(self.window).expect("a picture");
        let file = format!("{}/{name}.png", self.to);
        picture.save(&file).expect("a file");
        println!("{file} {}x{}", picture.width(), picture.height());
    }
}
fn main() {
    let mut args = std::env::args().skip(1);
    let to = args.next().unwrap_or_else(|| ".".into());
    let styles: Vec<StyleId> = match args.next().as_deref() {
        None | Some("all") => StyleId::ALL.to_vec(),
        Some(some) => some.split(',').filter_map(StyleId::from_id).collect(),
    };
    std::fs::create_dir_all(&to).expect("the folder");
    let letters = gpui_platform::current_platform(true).text_system();
    let mut cx = HeadlessAppContext::with_platform(letters, Arc::new(()), gpui_platform::current_headless_renderer);
    cx.update(|cx| ui::init(Look { mode: Mode::Light, ..Look::default() }, cx)).expect("the fonts");
    let mut board: Option<Entity<Board>> = None;
    let window = cx
        .open_window(size(px(1140.), px(600.)), |window, cx| {
            ui::root(
                |window, cx| {
                    let one = cx.new(|cx| Board::new(window, cx));
                    board = Some(one.clone());
                    one
                },
                window,
                cx,
            )
        })
        .expect("a window")
        .into();
    let board = board.expect("the board");
    cx.simulate_window_scale_factor_change(window, 2.);
    let mut shots = Shots { cx, window, to };
    shots.settle(4);
    for style in styles {
        for mode in [Mode::Light, Mode::Dark] {
            shots.cx.update(|cx| ui::theme::change(cx, |look| (look.style, look.mode) = (style, mode)));
            shots.settle(12);
            let name = format!("{}-{}", style.id(), if mode == Mode::Dark { "dark" } else { "light" });
            shots.save(&name);
        }
    }

    // The same parts under the hand. "Send order" is the first button on the right.
    shots.cx.update(|cx| ui::theme::change(cx, |look| (look.style, look.mode) = (StyleId::Pop, Mode::Light)));
    shots.settle(12);
    let send = point(px(28. + 380. + 28. + 40.), px(28. + 20.));
    shots.over(send);
    shots.settle(12);
    shots.save("hand-over");
    shots.down(send);
    shots.settle(12);
    shots.save("hand-down");
    shots.up(send);
    shots.over(point(px(5.), px(5.)));
    shots.settle(12);
    let clicks = shots.cx.update(|cx| board.read(cx).clicks);
    assert_eq!(clicks, 1, "one press is one click");

    // Tab to the first field, type, and go on to the switch, which space turns.
    shots.cx.update(|cx| ui::theme::change(cx, |look| look.style = StyleId::Lobby));
    let name = shots.cx.update(|cx| board.read(cx).name.clone());
    shots
        .cx
        .update_window(shots.window, |_, window, cx| name.update(cx, |n, cx| n.focus(window, cx)))
        .expect("the window");
    shots.settle(2);
    shots.keys("a c m e");
    assert_eq!(shots.cx.update(|cx| name.read(cx).value()), "acme");
    shots.settle(6);
    shots.save("keys-field");
    shots.keys("tab tab");
    shots.settle(8);
    shots.save("keys-switch");
    shots.keys("space");
    assert!(!shots.cx.update(|cx| board.read(cx).late()), "space turns the switch");

    // The mark goes along with the tab that is pressed.
    let papers = point(px(600.), px(176.));
    shots.over(papers);
    shots.down(papers);
    shots.up(papers);
    shots.settle(12);
    assert_eq!(shots.cx.update(|cx| board.read(cx).tab().to_string()), "papers");
    shots.save("hand-tab");

    // Down goes on in the list, Enter chooses, and only then.
    let list = shots.cx.update(|cx| board.read(cx).list.clone());
    shots
        .cx
        .update_window(shots.window, |_, window, cx| list.read(cx).focus_handle(cx).focus(window, cx))
        .expect("the window");
    shots.keys("down down");
    shots.settle(4);
    shots.save("keys-list");
    assert_eq!(shots.cx.update(|cx| (list.read(cx).at(), list.read(cx).chosen())), (3, Some(1)));
    shots.keys("enter end");
    assert_eq!(shots.cx.update(|cx| (list.read(cx).at(), list.read(cx).chosen())), (7, Some(3)));
}
