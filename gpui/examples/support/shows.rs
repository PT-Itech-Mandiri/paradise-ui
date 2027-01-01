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

// part: card-inspector
struct Album;
impl Render for Album {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let card = |id: &'static str, note: &'static str| {
            CardInspector::new(id, prints::name(id), move |size, corner| prints::label(id, size, corner), prints::back)
                .width(150.)
                .note(note)
        };
        div()
            .flex()
            .gap(px(20.))
            .child(card("whale", "Four colours on cream paper. Turn it to see the pattern all twelve share."))
            .child(card("comet", "The rarest of the set. Its film of colour only shows while you turn it.").foil(true))
            .child(card("owl", "Printed at night, says the owl."))
    }
}
// end
// part: story-player
struct Year {
    dialog: gpui::Entity<DialogState>,
}
impl Render for Year {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let dialog = self.dialog.clone();
        let page = |id: &'static str, ground: u32, when: &'static str, count: &'static str, of: &'static str| {
            Story::new(when, move |size, _| {
                div()
                    .w(size.width)
                    .h(size.height)
                    .bg(gpui::rgb(ground))
                    .text_color(gpui::rgb(0xF7ECD8))
                    .flex()
                    .flex_col()
                    .items_center()
                    .justify_center()
                    .gap(px(12.))
                    .child(div().text_size(px(14.)).font_weight(FontWeight::BOLD).child(when))
                    .child(prints::art(id, false).w(size.width * 0.62).h(size.width * 0.62))
                    .child(div().text_size(px(72.)).line_height(px(80.)).font_weight(FontWeight::EXTRA_BOLD).child(count))
                    .child(div().text_size(px(16.)).font_weight(FontWeight::SEMIBOLD).child(of))
            })
        };
        let stories = vec![
            page("whale", 0x1D5653, "January to March", "31", "books begun"),
            page("moon", 0x182643, "April to June", "118", "evenings with a page"),
            page("tulip", 0xA52C22, "July to September", "9", "read in the garden"),
            page("comet", 0x25395F, "October to December", "27", "books finished"),
        ];
        div()
            .child(Button::new("year", "Look back at the year").on_click(move |_, window, cx| {
                dialog.update(cx, |d, cx| d.open(window, cx))
            }))
            .child(StoryPlayer::new(&self.dialog, "Your year in books", stories))
    }
}
// end
// part: flip-book
struct Labels;
/// A page of the album: the places for four labels, some of them still empty.
fn slots(title: &'static str, ids: [&'static str; 4], from: usize) -> impl Fn(gpui::Size<gpui::Pixels>) -> BookPage {
    const HAVE: [&str; 9] = ["lighthouse", "whale", "crab", "lemon", "tulip", "snail", "moon", "kite", "comet"];
    move |size| {
        let wide = (f32::from(size.width) - 44.) / 2.;
        let high = (wide * 7. / 5.).min((f32::from(size.height) - 88.) / 2.);
        let wide = (high * 5. / 7.).floor();
        let have = ids.iter().filter(|id| HAVE.contains(id)).count();
        BookPage::new().title(title).note(format!("{have} of 4")).child(
            div().flex().flex_wrap().justify_center().gap(px(10.)).children(ids.iter().enumerate().map(|(i, &id)| {
                let size = gpui::size(px(wide), px(high.floor()));
                if HAVE.contains(&id) {
                    prints::label(id, size, px(6.)).into_any_element()
                } else {
                    div()
                        .w(size.width)
                        .h(size.height)
                        .rounded(px(6.))
                        .border_2()
                        .border_dashed()
                        .border_color(gpui::rgb(0x9A93A0))
                        .flex()
                        .items_center()
                        .justify_center()
                        .text_size(px(16.))
                        .font_weight(FontWeight::BOLD)
                        .child(format!("{}", from + i))
                        .into_any_element()
                }
            })),
        )
    }
}
fn plate(id: &'static str) -> impl Fn(gpui::Size<gpui::Pixels>) -> gpui::Div {
    move |size| div().w(size.width).h(size.height).child(prints::art(id, true).size_full())
}
impl Render for Labels {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let book = FlipBook::new("album", "Matchbox labels")
            .max_page(260.)
            .cover(gpui::rgb(0xA52C22).into(), |_| {
                BookCover::new("Matchbox labels")
                    .note("Twelve to find")
                    .child(prints::label("whale", gpui::size(px(150.), px(210.)), px(8.)))
            })
            .page(slots("Sea", ["lighthouse", "whale", "boat", "crab"], 1))
            .page(plate("whale"))
            .page(slots("Garden", ["lemon", "tulip", "mushroom", "snail"], 5))
            .page(plate("tulip"))
            .page(slots("Sky", ["moon", "kite", "owl", "comet"], 9))
            .page(plate("comet"))
            .section("Sea", 1, gpui::rgb(0x2B7672).into())
            .section("Garden", 3, gpui::rgb(0x54774A).into())
            .section("Sky", 5, gpui::rgb(0x25395F).into());
        div().w(px(680.)).child(book)
    }
}
// end
// part: pack-opening
struct Packs;
fn pack(label: &'static str, colour: u32, picture: &'static str, ids: &[&'static str], new: &[&str]) -> Pack {
    let count = ids.len();
    let front = move |size: gpui::Size<gpui::Pixels>| {
        let wide = f32::from(size.width);
        div()
            .w(size.width)
            .h(size.height)
            .flex()
            .flex_col()
            .items_center()
            .pt(size.height * 0.16)
            .pb(size.height * 0.11)
            .text_color(gpui::rgb(0xF7ECD8))
            .child(div().text_size(px(wide * 0.11)).line_height(px(wide * 0.14)).font_weight(FontWeight::EXTRA_BOLD).child(label))
            .child(div().text_size(px(12.)).font_weight(FontWeight::BOLD).child(format!("{count} matchbox labels")))
            .child(div().flex_1())
            .child(
                div().size(px(wide * 0.76)).rounded_full().border_5().border_color(gpui::rgb(0xF7ECD8)).child(
                    prints::art(picture, true).size(px(wide * 0.76 - 10.)).rounded_full(),
                ),
            )
    };
    let cards = ids
        .iter()
        .map(|&id| {
            let rarity = match id {
                "comet" => Rarity::Legendary,
                "whale" | "owl" => Rarity::Rare,
                "lighthouse" | "tulip" | "snail" | "moon" => Rarity::Uncommon,
                _ => Rarity::Common,
            };
            let card = PackCard::new(prints::cards(&[id]).remove(0)).rarity(rarity);
            if new.contains(&id) { card.mark("New") } else { card }
        })
        .collect();
    Pack::new(label, gpui::rgb(colour).into(), front, cards)
}
impl Render for Packs {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let packs = vec![
            pack("Night sky", 0x25395F, "moon", &["kite", "moon", "crab", "owl", "comet"], &["owl", "comet"]),
            pack("Low tide", 0x2B7672, "crab", &["crab", "boat", "lighthouse", "whale"], &["whale"]),
            pack("Orchard", 0xA52C22, "lemon", &["lemon", "mushroom", "tulip", "snail", "kite"], &["tulip"]),
        ];
        div().w(px(520.)).child(PackOpening::new("packs", packs, prints::back).finish("Start again", |_, _| {}))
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
        Demo::new("card-inspector", (560., 620.), |_, _| Album),
        Demo::new("story-player", (700., 720.), |_, cx| Year { dialog: cx.new(DialogState::new) }),
        Demo::new("flip-book", (720., 490.), |_, _| Labels),
        Demo::new("pack-opening", (560., 620.), |_, _| Packs),
    ]
}
