use gpui::prelude::*;
use gpui::{App, Context, Entity, Render, SharedString, Window, div, px};
use paradise_gpui::{
    Badge, BadgeVariant, Button, ButtonSize, ButtonVariant, Card, Icon, IconButton, InputState, List, ListLine, ListState,
    Switch, Tab, Tabs, TextInput, Theme,
};

/// Made-up orders, only to have something to show.
pub const ORDERS: [(&str, &str, &str, BadgeVariant); 8] = [
    ("SO-1042", "Acme Refinery", "On the road", BadgeVariant::Info),
    ("SO-1043", "Northwind Water", "Packed", BadgeVariant::Neutral),
    ("SO-1044", "Blue Harbor Yard", "Late", BadgeVariant::Destructive),
    ("SO-1045", "Hillside Power", "Delivered", BadgeVariant::Success),
    ("SO-1046", "Granite Works", "Waiting", BadgeVariant::Warning),
    ("SO-1047", "Acme Refinery", "Packed", BadgeVariant::Neutral),
    ("SO-1048", "Lakeview Mills", "Delivered", BadgeVariant::Success),
    ("SO-1049", "Cedar Foundry", "On the road", BadgeVariant::Info),
];
/// The six first parts on one page.
pub struct Board {
    pub name: Entity<InputState>,
    wrong: Entity<InputState>,
    pub list: Entity<ListState>,
    late: bool,
    week: bool,
    tab: SharedString,
    pub clicks: usize,
}
impl Board {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            name: cx.new(|cx| InputState::new(window, cx).placeholder("Name of the customer")),
            wrong: cx.new(|cx| InputState::new(window, cx).default_value("name@")),
            list: cx.new(|cx| {
                let mut list = ListState::new(ORDERS.len(), cx);
                list.choose(Some(1), cx);
                list
            }),
            late: true,
            week: false,
            tab: "goods".into(),
            clicks: 0,
        }
    }
    pub fn late(&self) -> bool {
        self.late
    }
    pub fn tab(&self) -> &str {
        &self.tab
    }
    fn order(&self, cx: &mut Context<Self>) -> Card {
        let gap = Theme::of(cx).metrics.gap_box * 0.6;
        Card::new()
            .title("SO-1042")
            .text("Acme Refinery")
            .action(Badge::new("On the road").dot().variant(BadgeVariant::Info))
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap(gap)
                    .child("36 pipes of 6 inch, 12.4 tons, due on 28 December.")
                    .child(TextInput::new(&self.name).label("Name"))
                    .child(TextInput::new(&self.wrong).label("Email").invalid(true))
                    .child(
                        Switch::new("late", "Tell me when an order is late")
                            .on(self.late)
                            .on_change(cx.listener(|this, on, _, cx| {
                                this.late = *on;
                                cx.notify();
                            })),
                    )
                    .child(
                        Switch::new("week", "Send the numbers of the week")
                            .on(self.week)
                            .on_change(cx.listener(|this, on, _, cx| {
                                this.week = *on;
                                cx.notify();
                            })),
                    )
                    .child(Switch::new("owner", "Only an owner can change this").disabled(true)),
            )
            .footer(Button::new("open", "Open").size(ButtonSize::Small))
            .footer(Button::new("where", "Where is it?").size(ButtonSize::Small).variant(ButtonVariant::Ghost))
    }
    fn buttons(&self, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let row = || div().flex().flex_wrap().items_center().gap(px(12.));
        div()
            .flex()
            .flex_col()
            .gap(px(16.))
            .child(
                row()
                    .child(Button::new("send", "Send order").on_click(cx.listener(|this, _, _, cx| {
                        this.clicks += 1;
                        cx.notify();
                    })))
                    .child(Button::new("draft", "Keep draft").variant(ButtonVariant::Secondary))
                    .child(Button::new("preview", "Preview").variant(ButtonVariant::Outline))
                    .child(Button::new("cancel", "Cancel").variant(ButtonVariant::Ghost))
                    .child(Button::new("delete", "Delete").variant(ButtonVariant::Destructive)),
            )
            .child(
                row()
                    .child(Button::new("small", "Small").size(ButtonSize::Small))
                    .child(Button::new("usual", "Usual").icon(Icon::Plus))
                    .child(Button::new("large", "Large").size(ButtonSize::Large).icon_end(Icon::ArrowRight))
                    .child(IconButton::new("add", Icon::Plus, "Add").variant(ButtonVariant::Outline))
                    .child(Button::new("busy", "Sending").loading(true))
                    .child(Button::new("off", "Not now").disabled(true))
                    .child(Button::new("more", "Read more").variant(ButtonVariant::Link)),
            )
    }
    fn tabs(&self, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let text = match self.tab.as_ref() {
            "goods" => "36 pipes of 6 inch, in 3 bundles.",
            "papers" => "The mill certificate and the packing list.",
            _ => "Nobody has written yet.",
        };
        let board = cx.entity();
        div()
            .flex()
            .flex_col()
            .gap(px(12.))
            .child(
                Tabs::new("parts", self.tab.clone())
                    .tab(Tab::new("goods", "Goods").icon(Icon::Box))
                    .tab(Tab::new("papers", "Papers").icon(Icon::File))
                    .tab(Tab::new("talk", "Remarks").icon(Icon::Message))
                    .on_change(move |tab, _, cx| {
                        board.update(cx, |this, cx| {
                            this.tab = tab.clone();
                            cx.notify();
                        })
                    }),
            )
            .child(text)
    }
    fn orders(&self, cx: &App) -> impl IntoElement + use<> {
        let high = Theme::of(cx).metrics.h_item * 5.;
        Card::new().title("Orders").child(div().h(high).child(List::new(&self.list, "Orders", |i, _, _| {
            let (number, who, state, colour) = ORDERS[i];
            ListLine::new(number).icon(Icon::File).note(who).end(Badge::new(state).variant(colour))
        })))
    }
}
impl Render for Board {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .flex()
            .items_start()
            .gap(px(28.))
            .p(px(28.))
            .child(div().w(px(380.)).flex_none().child(self.order(cx)))
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .gap(px(24.))
                    .child(self.buttons(cx))
                    .child(self.tabs(cx))
                    .child(self.orders(cx)),
            )
    }
}
