//! Pictures of the parts without a screen, drawn by GPUI's own renderer: `cargo run --example shots -- <folder> <style,style|all>`.
//! On Linux a software Vulkan driver is enough: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json
#[path = "support/board.rs"]
mod board;
#[path = "support/shots.rs"]
mod shots;

use board::Board;
use gpui::prelude::*;
use gpui::Focusable as _;
use paradise_gpui::{self as ui, Look, Mode, StyleId};
use shots::{Shots, headless};

fn main() {
    let mut args = std::env::args().skip(1);
    let to = args.next().unwrap_or_else(|| ".".into());
    let styles: Vec<StyleId> = match args.next().as_deref() {
        None | Some("all") => StyleId::ALL.to_vec(),
        Some(some) => some.split(',').map(|id| StyleId::from_id(id).unwrap_or_else(|| panic!("no style {id}"))).collect(),
    };
    std::fs::create_dir_all(&to).expect("the folder");
    let mut cx = headless();
    let (mut shots, board) = Shots::open(&mut cx, &to, (1140., 600.), |window, cx| cx.new(|cx| Board::new(window, cx)));
    for style in styles {
        for mode in [Mode::Light, Mode::Dark] {
            shots.cx.update(|cx| ui::theme::change(cx, |look| (look.style, look.mode) = (style, mode)));
            shots.settle(12);
            let name = format!("{}-{}", style.id(), if mode == Mode::Dark { "dark" } else { "light" });
            shots.save(&name);
        }
    }

    // The same parts under the hand. "Send order" is the first button on the right.
    for style in [StyleId::Pop, StyleId::Console] {
        shots.cx.update(|cx| ui::theme::change(cx, |look| *look = Look { style, mode: Mode::Light, ..*look }));
        shots.settle(12);
        shots.over(476., 48.);
        shots.settle(12);
        shots.save(&format!("hand-over-{}", style.id()));
        shots.down(476., 48.);
        shots.settle(12);
        shots.save(&format!("hand-down-{}", style.id()));
        shots.up(476., 48.);
        shots.over(5., 5.);
        shots.settle(12);
    }
    let clicks = shots.cx.update(|cx| board.read(cx).clicks);
    assert_eq!(clicks, 2, "one press is one click");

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
    shots.press(600., 176.);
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
