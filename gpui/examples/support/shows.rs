//! The views of the showpieces. The docs show the code between each two marks.
use super::demo::Demo;
#[path = "prints.rs"]
pub mod prints;

use gpui::prelude::*;
use gpui::{Context, FontWeight, SharedString, Window, div, px};
use paradise_gpui::*;
use std::time::Duration;

// part: card-fan
struct Fan {
    open: bool,
    chosen: Option<SharedString>,
}
impl Render for Fan {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let cards = prints::cards(&["lighthouse", "lemon", "moon", "whale", "tulip", "comet", "snail"]);
        let words = self.chosen.as_ref().map_or("Choose a card".into(), |id| format!("You chose {}", prints::name(id)));
        let me = cx.entity();
        div()
            .w(px(700.))
            .flex()
            .flex_col()
            .items_center()
            .gap(px(16.))
            .child(CardFan::new("hand", "Your hand", cards).open(self.open).chosen(self.chosen.clone()).on_change(
                move |to, _, cx| {
                    me.update(cx, |this: &mut Fan, cx| {
                        this.chosen = to.clone();
                        cx.notify();
                    })
                },
            ))
            .child(words)
            .child(
                Button::new("gather", if self.open { "Gather them" } else { "Spread them out" })
                    .variant(ButtonVariant::Outline)
                    .on_click(cx.listener(|this, _, _, cx| {
                        this.open = !this.open;
                        cx.notify();
                    })),
            )
    }
}
// end
// part: card-stack
struct Pile {
    top: usize,
}
impl Render for Pile {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let cards = prints::cards(&["lighthouse", "lemon", "moon", "whale", "tulip", "comet", "snail", "owl"]);
        let me = cx.entity();
        div().w(px(440.)).child(CardStack::new("pile", "Matchbox labels", cards).index(self.top).size(200.).on_change(
            move |to, _, cx| {
                me.update(cx, |this: &mut Pile, cx| {
                    this.top = *to;
                    cx.notify();
                })
            },
        ))
    }
}
// end
// part: tactile-card
struct Lot;
impl Render for Lot {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        div().w(px(320.)).child(
            TactileCard::new("lot", "Lot H-884, cleared")
                .tone(Paint::Navy)
                .on_click(|_, _| println!("open the lot"))
                .child(
                    div()
                        .flex()
                        .justify_between()
                        .child(div().font_family(t.fonts.mono.clone()).text_size(px(12.)).child("LOT H-884"))
                        .child(Badge::new("Cleared").dot().variant(BadgeVariant::Success)),
                )
                .child(div().mt(px(8.)).text_size(px(16.)).font_weight(FontWeight::EXTRA_BOLD).child("12 in Seamless SCH 80"))
                .child(
                    div()
                        .mt(px(4.))
                        .text_size(px(14.))
                        .text_color(t.colours.muted_foreground)
                        .child("18 lengths ready at west rack for afternoon loading."),
                ),
        )
    }
}
// end
// part: tear-ticket
struct Slip;
impl Render for Slip {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let line = |what: &'static str, many: &'static str| div().flex().justify_between().child(what).child(many);
        div().w(px(320.)).child(
            TearTicket::new("pick", "Send for picking")
                .hint("Pull down, or click")
                .reset_after(Duration::from_millis(2600))
                .child(div().text_size(px(14.)).font_weight(FontWeight::EXTRA_BOLD).child("Pick list PL-0318"))
                .child(
                    div()
                        .mt(px(12.))
                        .pb(px(28.))
                        .flex()
                        .flex_col()
                        .gap(px(6.))
                        .text_size(px(14.))
                        .child(line("Hex bolt M12", "240"))
                        .child(line("Gasket DN 50", "16"))
                        .child(line("Flange DN 50", "8")),
                ),
        )
    }
}
// end
// part: stamp-pad
struct Quote {
    answer: Option<SharedString>,
}
impl Render for Quote {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let me = cx.entity();
        let options = vec![
            StampOption::new("yes", "Approve", "Approved").tone(Paint::Teal),
            StampOption::new("no", "Reject", "Rejected").tone(Paint::Red),
        ];
        div().flex().child(
            StampPad::new("quote", "Quotation Q-2211", options)
                .by("R. Place")
                .on("14 Jan 2027")
                .value(self.answer.clone())
                .on_change(move |to, _, cx| {
                    me.update(cx, |this: &mut Quote, cx| {
                        this.answer = Some(to.clone());
                        cx.notify();
                    })
                }),
        )
    }
}
// end
// part: swipe-deck
struct Keeping;
impl Render for Keeping {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let cards = prints::cards(&["tulip", "comet", "snail", "owl", "crab", "kite", "boat", "mushroom"]);
        div().w(px(440.)).child(SwipeDeck::new("keep", "Which labels to keep", cards).size(200.).done(|all| {
            let kept = all.iter().filter(|c| c.1 == DeckSide::Right).count();
            format!("You kept {kept} of {}.", all.len())
        }))
    }
}
// end
// part: drawer-stack
struct Order {
    open: Option<SharedString>,
}
impl Render for Order {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let me = cx.entity();
        let trays = vec![
            DrawerTray::new("lines", "Lines", "Twelve lines, all in stock. The heaviest box weighs 18 kg.").note("12 items"),
            DrawerTray::new("papers", "Papers", "Invoice, packing list and certificate of origin. All three are signed.")
                .note("3 files"),
            DrawerTray::new("notes", "Notes", "Call the gate before arriving. Deliver to dock 4."),
        ];
        div().w(px(448.)).child(DrawerStack::new("order", "Order SO-1042", trays).open(self.open.clone()).on_change(
            move |to, _, cx| {
                me.update(cx, |this: &mut Order, cx| {
                    this.open = to.clone();
                    cx.notify();
                })
            },
        ))
    }
}
// end

// part: tilt-card
struct Posters;
impl Render for Posters {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let poster = |id: &'static str, low: bool| {
            let name = div().absolute().left(px(16.)).right(px(16.)).text_size(px(22.)).font_weight(FontWeight::EXTRA_BOLD);
            let name = if low { name.bottom(px(16.)) } else { name.top(px(16.)) };
            TiltCard::new(id, prints::name(id))
                .size(px(200.), px(280.))
                .ground(prints::ground(id))
                .foil(id == "comet")
                .layer(34., prints::art(id, false).size_full().rounded(px(18.)))
                .layer(52., div().size_full().child(name.text_color(gpui::rgb(0xF7ECD8)).child(prints::name(id))))
        };
        div().flex().gap(px(28.)).child(poster("comet", false)).child(poster("owl", true)).child(poster("whale", true))
    }
}
// end
// part: medal-reveal
struct Medals {
    round: usize,
}
impl Render for Medals {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let medals = [
            (Metal::Gold, "Hundred days", "Something done on a hundred days in a row.", 0x25395F, 0xCF3F2E, "100"),
            (Metal::Silver, "Second wind", "Came back after a month away.", 0x1D5653, 0x9CC5C9, "II"),
            (Metal::Bronze, "First mountain", "The first list that was finished.", 0x34512F, 0xE8AA32, "I"),
        ];
        let (metal, name, note, one, other, mark) = medals[self.round % medals.len()];
        div()
            .w(px(400.))
            .flex()
            .flex_col()
            .items_center()
            .gap(px(20.))
            .child(
                // Another id hangs the next medal from the top again.
                MedalReveal::new(("medal", self.round), name)
                    .note(note)
                    .metal(metal)
                    .ribbon(gpui::rgb(one).into(), gpui::rgb(other).into())
                    .mark(div().text_size(px(34.)).font_weight(FontWeight::EXTRA_BOLD).child(mark)),
            )
            .child(Button::new("next", "Give the next medal").on_click(cx.listener(|this, _, _, cx| {
                this.round += 1;
                cx.notify();
            })))
    }
}
// end
// part: paper-tray
struct Papers {
    files: Vec<TrayFile>,
}
impl Render for Papers {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let me = cx.entity();
        div().w(px(384.)).child(
            PaperTray::new("papers", "Supplier papers")
                .accept(["pdf", "xlsx", "png", "jpg"])
                .max(6)
                .files(self.files.clone())
                .on_change(move |files, _, cx| {
                    me.update(cx, |this: &mut Papers, cx| {
                        this.files = files.clone();
                        cx.notify();
                    })
                }),
        )
    }
}
// end
// part: drag-to-bin
struct Sorting;
impl Render for Sorting {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        // A small print with a white edge, as from a photo booth.
        let photos = ["lighthouse", "lemon", "moon", "whale", "tulip", "comet", "snail"]
            .map(|id| {
                ShowCard::new(id, prints::name(id), move |size, _| {
                    div()
                        .w(size.width)
                        .h(size.height)
                        .p(px(6.))
                        .rounded(px(4.))
                        .bg(gpui::rgb(0xF7ECD8))
                        .child(prints::art(id, true).size_full().rounded(px(2.)))
                })
            })
            .to_vec();
        div().w(px(700.)).child(DragToBin::new("prints", "Prints", photos).cell(84., 98.).empty("All thrown away"))
    }
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::new("card-fan", (760., 420.), |_, _| Fan { open: true, chosen: Some("moon".into()) }),
        Demo::new("card-stack", (480., 430.), |_, _| Pile { top: 0 }),
        Demo::new("tactile-card", (360., 190.), |_, _| Lot),
        Demo::new("tear-ticket", (360., 320.), |_, _| Slip),
        Demo::new("stamp-pad", (330., 330.), |_, _| Quote { answer: Some("yes".into()) }),
        Demo::new("swipe-deck", (480., 450.), |_, _| Keeping),
        Demo::new("drawer-stack", (488., 420.), |_, _| Order { open: Some("papers".into()) }),
        Demo::new("tilt-card", (700., 330.), |_, _| Posters),
        Demo::new("medal-reveal", (440., 490.), |_, _| Medals { round: 0 }),
        Demo::new("paper-tray", (424., 320.), |_, _| Papers {
            files: vec![TrayFile::new("invoice-1042.pdf", 182_000), TrayFile::new("packing-list.xlsx", 64_000)],
        }),
        Demo::new("drag-to-bin", (740., 420.), |_, _| Sorting),
    ]
}
