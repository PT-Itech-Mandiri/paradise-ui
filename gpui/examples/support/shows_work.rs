//! The showpieces pressed and typed on. Used by `parts.rs` only.
use super::checks::Kept;
use super::shows::prints;
use super::{Maker, is};
use gpui::prelude::*;
use gpui::{AnyElement, Context, SharedString, div};
use paradise_gpui::*;

fn keep<T: PartialEq + Clone + 'static>(cx: &mut Context<Kept<T>>) -> impl Fn(&T, &mut gpui::Window, &mut gpui::App) + 'static {
    let me = cx.entity();
    move |to, _, cx| {
        me.update(cx, |this, cx| {
            this.value = to.clone();
            cx.notify();
        })
    }
}
fn fan(chosen: &Option<SharedString>, cx: &mut Context<Kept<Option<SharedString>>>) -> AnyElement {
    CardFan::new("fan", "Hand", prints::cards(&["moon", "lemon", "whale"]))
        .chosen(chosen.clone())
        .on_change(keep(cx))
        .into_any_element()
}
fn pile(top: &usize, cx: &mut Context<Kept<usize>>) -> AnyElement {
    CardStack::new("pile", "Pile", prints::cards(&["moon", "lemon", "whale"])).index(*top).size(100.).on_change(keep(cx)).into_any_element()
}
fn lot(opened: &usize, cx: &mut Context<Kept<usize>>) -> AnyElement {
    let (me, next) = (cx.entity(), opened + 1);
    TactileCard::new("lot", "Lot")
        .on_click(move |_, cx| {
            me.update(cx, |this, cx| {
                this.value = next;
                cx.notify();
            })
        })
        .child("Lot H-884")
        .into_any_element()
}
fn slip(sent: &usize, cx: &mut Context<Kept<usize>>) -> AnyElement {
    let (me, next) = (cx.entity(), sent + 1);
    TearTicket::new("slip", "Send")
        .on_tear(move |_, cx| {
            me.update(cx, |this, cx| {
                this.value = next;
                cx.notify();
            })
        })
        .child("Pick list")
        .into_any_element()
}
fn quote(answer: &Option<SharedString>, cx: &mut Context<Kept<Option<SharedString>>>) -> AnyElement {
    let (me, options) = (
        cx.entity(),
        vec![StampOption::new("yes", "Approve", "Approved"), StampOption::new("no", "Reject", "Rejected")],
    );
    StampPad::new("quote", "Quotation", options)
        .value(answer.clone())
        .on_change(move |to, _, cx| {
            me.update(cx, |this, cx| {
                this.value = Some(to.clone());
                cx.notify();
            })
        })
        .into_any_element()
}
fn deck(all: &Vec<(SharedString, DeckSide)>, cx: &mut Context<Kept<Vec<(SharedString, DeckSide)>>>) -> AnyElement {
    let (decided, undone) = (cx.entity(), cx.entity());
    let _ = all;
    SwipeDeck::new("deck", "Deck", prints::cards(&["moon", "lemon", "whale"]))
        .size(80.)
        .on_decide(move |choice, _, cx| {
            decided.update(cx, |this, cx| {
                this.value.push(choice.clone());
                cx.notify();
            })
        })
        .on_undo(move |_, _, cx| {
            undone.update(cx, |this, cx| {
                this.value.pop();
                cx.notify();
            })
        })
        .into_any_element()
}
fn cabinet(open: &Option<SharedString>, cx: &mut Context<Kept<Option<SharedString>>>) -> AnyElement {
    let trays = vec![DrawerTray::new("a", "Lines", div()), DrawerTray::new("b", "Papers", div())];
    DrawerStack::new("cabinet", "Order", trays).room(60.).open(open.clone()).on_change(keep(cx)).into_any_element()
}

pub fn shoot(m: &mut Maker) {
    macro_rules! kept {
        ($name:expr, $value:expr, $draw:path, $keys:expr) => {{
            let view = m.part(concat!("work-", $name), (476., 320.), |_, cx| cx.new(|_| Kept::new($value, $draw)), |s| {
                s.keys($keys);
                s.settle(12);
            });
            m.cx.update(|cx| view.read(cx).value.clone())
        }};
    }
    is("the keys choose a card of the hand", kept!("card-fan", None, fan, "tab right enter"), Some("lemon".into()));
    is("right puts the top card under the pile", kept!("card-stack", 0, pile, "tab right"), 1);
    is("left brings the last one out", kept!("card-stack-back", 0, pile, "tab left"), 2);
    is("Enter opens a tactile card", kept!("tactile-card", 0, lot, "tab enter"), 1);
    is("Enter tears the stub off, once", kept!("tear-ticket", 0, slip, "tab enter enter"), 1);
    is("space stamps, arrows go to the other stamp", kept!("stamp-pad", None, quote, "tab right space"), Some("no".into()));
    let all = kept!("swipe-deck", Vec::new(), deck, "tab right left left backspace");
    let sides: Vec<DeckSide> = all.iter().map(|c| c.1).collect();
    is("the arrows decide and backspace takes one back", sides, vec![DeckSide::Right, DeckSide::Left]);
    is("Enter pulls a drawer out", kept!("drawer-stack", None, cabinet, "tab enter"), Some("a".into()));
}
