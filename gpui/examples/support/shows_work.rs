//! The showpieces pressed and typed on. Used by `parts.rs` only.
// `Kept` hands the drawing function what it holds, a Vec included.
#![allow(clippy::ptr_arg)]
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

fn tray(files: &Vec<TrayFile>, cx: &mut Context<Kept<Vec<TrayFile>>>) -> AnyElement {
    PaperTray::new("tray", "Papers").files(files.clone()).on_change(keep(cx)).into_any_element()
}
fn sorting(gone: &Vec<SharedString>, cx: &mut Context<Kept<Vec<SharedString>>>) -> AnyElement {
    let (removed, restored) = (cx.entity(), cx.entity());
    let _ = gone;
    DragToBin::new("bin", "Prints", prints::cards(&["moon", "lemon"]))
        .cell(70., 80.)
        .on_remove(move |id, _, cx| {
            removed.update(cx, |this, cx| {
                this.value.push(id.clone());
                cx.notify();
            })
        })
        .on_restore(move |_, _, cx| {
            restored.update(cx, |this, cx| {
                this.value.pop();
                cx.notify();
            })
        })
        .into_any_element()
}

fn albums(value: &Vec<bool>, cx: &mut Context<Kept<Vec<bool>>>) -> AnyElement {
    let (me, now) = (cx.entity(), value.clone());
    CardInspector::new("inspector", "Moon", |s, r| prints::label("moon", s, r), prints::back)
        .width(120.)
        .on_open_change(move |open, _, cx| {
            let mut next = now.clone();
            next.push(open);
            me.update(cx, |this, cx| {
                this.value = next;
                cx.notify();
            })
        })
        .into_any_element()
}
type Told = (gpui::Entity<DialogState>, usize);
fn year(value: &Told, cx: &mut Context<Kept<Told>>) -> AnyElement {
    let (me, dialog) = (cx.entity(), value.0.clone());
    let opens = dialog.clone();
    let page = |title: &'static str| {
        Story::new(title, |size, _| gpui::div().w(size.width).h(size.height).bg(gpui::black()))
    };
    gpui::div()
        .child(Button::new("year", "Open").on_click(move |_, window, cx| opens.update(cx, |d, cx| d.open(window, cx))))
        .child(StoryPlayer::new(&dialog, "Year", vec![page("a"), page("b"), page("c")]).on_change(move |i, _, cx| {
            me.update(cx, |this, cx| {
                this.value.1 = *i;
                cx.notify();
            })
        }))
        .into_any_element()
}
fn album(_: &usize, cx: &mut Context<Kept<usize>>) -> AnyElement {
    let me = cx.entity();
    (0..4)
        .fold(FlipBook::new("book", "Album"), |book, i| book.page(move |_| gpui::div().child(format!("{i}"))))
        .cover(gpui::black(), |_| gpui::div())
        .max_page(180.)
        .on_change(move |page, cx| {
            me.update(cx, |this, cx| {
                this.value = page;
                cx.notify();
            })
        })
        .into_any_element()
}
fn packs(value: &Vec<SharedString>, cx: &mut Context<Kept<Vec<SharedString>>>) -> AnyElement {
    let me = cx.entity();
    let tell = move |word: SharedString, cx: &mut gpui::App| {
        me.update(cx, |this, cx| {
            this.value.push(word);
            cx.notify();
        })
    };
    let _ = value;
    let cards = prints::cards(&["kite", "moon", "owl"]).into_iter().map(PackCard::new).collect();
    let ended = tell.clone();
    PackOpening::new("packs", vec![Pack::new("Night", gpui::black(), |_| gpui::div(), cards)], prints::back)
        .on_reveal(move |id, _, cx| tell(id.clone(), cx))
        .on_end(move |_, _, cx| ended("end".into(), cx))
        .into_any_element()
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
    // Taking a paper out is the button under the tray.
    let files = vec![TrayFile::new("a.pdf", 1000), TrayFile::new("b.pdf", 2000)];
    is("the button under the tray takes a paper out", kept!("paper-tray", files, tray, "tab tab enter").len(), 1);
    // Let the fall happen.
    let bin = m.part("work-drag-to-bin", (476., 420.), |_, cx| cx.new(|_| Kept::new(Vec::new(), sorting)), |s| {
        s.keys("tab enter");
        s.settle(60);
    });
    is("Enter on the cross throws it in the bin", m.cx.update(|cx| bin.read(cx).value.clone()), vec![SharedString::from("moon")]);
    let bin = m.part("work-drag-to-bin-back", (476., 420.), |_, cx| cx.new(|_| Kept::new(Vec::new(), sorting)), |s| {
        s.keys("tab delete");
        s.settle(60);
        s.keys("ctrl-z");
        s.settle(60);
    });
    is("Ctrl+Z takes it out again", m.cx.update(|cx| bin.read(cx).value.len()), 0);
    let medal = m.part("work-medal-reveal", (300., 320.), |_, cx| {
        cx.new(|_| Kept::new(0_usize, |landed: &usize, cx| {
            let (me, next) = (cx.entity(), landed + 1);
            MedalReveal::new("medal", "First")
                .size(100.)
                .on_land(move |_, cx| {
                    me.update(cx, |this, cx| {
                        this.value = next;
                        cx.notify();
                    })
                })
                .into_any_element()
        }))
    }, |s| s.settle(90));
    is("a medal lands once", m.cx.update(|cx| medal.read(cx).value), 1);
    // A showpiece that takes a while gets it.
    let inspector = m.part("work-card-inspector", (476., 420.), |_, cx| cx.new(|_| Kept::new(Vec::new(), albums)), |s| {
        s.keys("tab enter");
        s.settle(60);
        s.keys("right");
        s.settle(30);
        s.keys("escape");
        s.settle(60);
    });
    is("Enter picks a card up and Escape puts it back", m.cx.update(|cx| inspector.read(cx).value.clone()), vec![true, false]);
    let story = m.part("work-story-player", (476., 520.), |_, cx| {
        let dialog = cx.new(DialogState::new);
        cx.new(|_| Kept::new((dialog, 0), year))
    }, |s| {
        s.keys("tab enter");
        s.settle(12);
        s.keys("right right");
        s.settle(12);
    });
    is("arrows and space go on through the story", m.cx.update(|cx| story.read(cx).value.1), 2);
    is("the arrows turn the pages", kept!("flip-book", 0, album, "tab right right"), 2);
    is("End shuts the book on its back", kept!("flip-book-end", 0, album, "tab end"), 5);
    let pack = m.part("work-pack-opening", (520., 600.), |_, cx| cx.new(|_| Kept::new(Vec::new(), packs)), |s| {
        s.keys("tab enter");
        s.settle(120);
        s.keys("enter");
        s.settle(40);
        s.keys("enter");
        s.settle(20);
        s.keys("enter");
        s.settle(40);
        s.keys("tab enter");
        s.settle(40);
    });
    let words: Vec<SharedString> = vec!["kite".into(), "moon".into(), "end".into()];
    is("a pack is torn, turned over and skipped to the end", m.cx.update(|cx| pack.read(cx).value.clone()), words);
}
