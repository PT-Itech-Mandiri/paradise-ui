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

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::new("card-fan", (760., 420.), |_, _| Fan { open: true, chosen: Some("moon".into()) }),
        Demo::new("card-stack", (480., 430.), |_, _| Pile { top: 0 }),
        Demo::new("tactile-card", (360., 190.), |_, _| Lot),
        Demo::new("tear-ticket", (360., 320.), |_, _| Slip),
        Demo::new("stamp-pad", (330., 330.), |_, _| Quote { answer: Some("yes".into()) }),
        Demo::new("swipe-deck", (480., 450.), |_, _| Keeping),
        Demo::new("drawer-stack", (488., 420.), |_, _| Order { open: Some("papers".into()) }),
    ]
}
