//! One small view for each part. The docs show the picture of each and the code between its two marks, so what is written
//! there has been compiled and drawn: `cargo run --example parts -- <folder> <style,style>`.
#[path = "support/basics.rs"]
mod basics;
#[path = "support/boards.rs"]
mod boards;
#[path = "support/checks.rs"]
mod checks;
#[path = "support/texts.rs"]
mod texts;
#[path = "support/controls.rs"]
mod controls;
#[path = "support/data.rs"]
mod data;
#[path = "support/demo.rs"]
mod demo;
#[path = "support/everyday.rs"]
mod everyday;
#[path = "support/dials.rs"]
mod dials;
#[path = "support/keys.rs"]
mod keys;
#[path = "support/loaders.rs"]
mod loaders;
#[path = "support/shows.rs"]
mod shows;
#[path = "support/dials_work.rs"]
mod dials_work;
#[path = "support/keys_work.rs"]
mod keys_work;
#[path = "support/loaders_work.rs"]
mod loaders_work;
#[path = "support/shows_work.rs"]
mod shows_work;
#[path = "support/flows.rs"]
mod flows;
#[path = "support/records.rs"]
mod records;
#[path = "support/shots.rs"]
mod shots;

use gpui::prelude::*;
use gpui::{App, Context, Entity, SharedString, Window, div, px};
use paradise_gpui::{self as ui, *};
use shots::{Shots, headless};

// part: button
struct Buttons {
    sent: usize,
}
impl Render for Buttons {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .gap(px(12.))
            .child(Button::new("send", "Send order").icon(Icon::Truck).on_click(cx.listener(|this, _, _, cx| {
                this.sent += 1;
                cx.notify();
            })))
            .child(Button::new("draft", "Keep draft").variant(ButtonVariant::Secondary))
            .child(Button::new("preview", "Preview").variant(ButtonVariant::Outline))
            .child(Button::new("cancel", "Cancel").variant(ButtonVariant::Ghost))
            .child(Button::new("delete", "Delete").variant(ButtonVariant::Destructive))
            .child(Button::new("busy", "Sending").loading(true))
            .child(Button::new("off", "Not now").disabled(true))
    }
}
// end
// part: icon-button
struct Tools;
impl Render for Tools {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .gap(px(8.))
            .child(IconButton::new("add", Icon::Plus, "Add").variant(ButtonVariant::Outline))
            .child(IconButton::new("copy", Icon::Copy, "Copy"))
            .child(IconButton::new("settings", Icon::Settings, "Settings"))
            .child(IconButton::new("delete", Icon::Trash, "Delete").variant(ButtonVariant::Destructive))
    }
}
// end
// part: text-input
struct Name {
    name: Entity<InputState>,
    email: Entity<InputState>,
}
impl Name {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            name: cx.new(|cx| InputState::new(window, cx).placeholder("Name of the customer")),
            email: cx.new(|cx| InputState::new(window, cx).default_value("name@")),
        }
    }
}
impl Render for Name {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(px(12.))
            .w(px(320.))
            .child(TextInput::new(&self.name).label("Customer").icon(Icon::Search))
            .child(TextInput::new(&self.email).label("Email").invalid(true))
    }
}
// end
// part: checkbox
struct Papers {
    list: bool,
    seal: bool,
}
impl Render for Papers {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (all, some) = (self.list && self.seal, self.list || self.seal);
        div()
            .flex()
            .flex_col()
            .gap(px(10.))
            .child(Checkbox::new("all", "All papers").on(all).partly(some && !all).on_change(cx.listener(
                move |this, _, _, cx| {
                    (this.list, this.seal) = (!all, !all);
                    cx.notify();
                },
            )))
            .child(Checkbox::new("list", "Packing list").on(self.list).on_change(cx.listener(|this, on, _, cx| {
                this.list = *on;
                cx.notify();
            })))
            .child(Checkbox::new("seal", "Mill certificate").on(self.seal).on_change(cx.listener(|this, on, _, cx| {
                this.seal = *on;
                cx.notify();
            })))
            .child(Checkbox::new("old", "Papers of last year").disabled(true))
    }
}
// end
// part: switch
struct Tell {
    late: bool,
}
impl Render for Tell {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(px(12.))
            .child(Switch::new("late", "Tell me when an order is late").on(self.late).on_change(cx.listener(
                |this, on, _, cx| {
                    this.late = *on;
                    cx.notify();
                },
            )))
            .child(Switch::new("week", "Send the numbers of the week"))
            .child(Switch::new("owner", "Only an owner can change this").disabled(true))
    }
}
// end
// part: radio-group
struct Way {
    way: SharedString,
}
impl Render for Way {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let this = cx.entity();
        RadioGroup::new("way", "How it is sent")
            .chosen(self.way.clone())
            .radio(Radio::new("road", "By road").note("Two days, to the gate"))
            .radio(Radio::new("sea", "By sea").note("Nine days, to the harbour"))
            .radio(Radio::new("air", "By air").note("Not for pipes").disabled(true))
            .on_change(move |way, _, cx| {
                this.update(cx, |this, cx| {
                    this.way = way.clone();
                    cx.notify();
                })
            })
    }
}
// end
// part: select
struct Carrier {
    carrier: SharedString,
}
impl Render for Carrier {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let this = cx.entity();
        div().w(px(280.)).child(
            Select::new("carrier", "Carrier")
                .chosen(self.carrier.clone())
                .choice(Choice::new("north", "Northwind Road").note("2 days"))
                .choice(Choice::new("lake", "Lakeview Freight").note("3 days"))
                .choice(Choice::new("harbor", "Blue Harbor Lines").note("9 days"))
                .choice(Choice::new("own", "Our own truck").disabled(true))
                .on_change(move |carrier, _, cx| {
                    this.update(cx, |this, cx| {
                        this.carrier = carrier.clone();
                        cx.notify();
                    })
                }),
        )
    }
}
// end
// part: card
struct OneOrder;
impl Render for OneOrder {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().w(px(380.)).child(
            Card::new()
                .title("SO-1042")
                .text("Acme Refinery")
                .action(Badge::new("On the road").dot().variant(BadgeVariant::Info))
                .child("36 pipes of 6 inch, 12.4 tons, due on 28 December.")
                .footer(Button::new("open", "Open").size(ButtonSize::Small))
                .footer(Button::new("where", "Where is it?").size(ButtonSize::Small).variant(ButtonVariant::Ghost)),
        )
    }
}
// end
// part: badge
struct States;
impl Render for States {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .gap(px(8.))
            .child(Badge::new("New").variant(BadgeVariant::Primary))
            .child(Badge::new("Packed"))
            .child(Badge::new("Draft").variant(BadgeVariant::Outline))
            .child(Badge::new("On the road").dot().variant(BadgeVariant::Info))
            .child(Badge::new("Delivered").icon(Icon::Check).variant(BadgeVariant::Success))
            .child(Badge::new("Waiting").dot().variant(BadgeVariant::Warning))
            .child(Badge::new("Late").dot().variant(BadgeVariant::Destructive))
    }
}
// end
// part: alert
struct News {
    shown: bool,
}
impl Render for News {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let this = cx.entity();
        div()
            .flex()
            .flex_col()
            .gap(px(12.))
            .w(px(520.))
            .when(self.shown, |d| {
                d.child(
                    Alert::new("late", "Two orders are late")
                        .tone(Tone::Warning)
                        .text("They wait for the certificate of the mill.")
                        .action(Button::new("show", "Show them").size(ButtonSize::Small).variant(ButtonVariant::Outline))
                        .on_close(move |_, cx| {
                            this.update(cx, |this, cx| {
                                this.shown = false;
                                cx.notify();
                            })
                        }),
                )
            })
            .child(Alert::new("sent", "The papers are at the customer").tone(Tone::Success))
            .child(Alert::new("info", "Prices are from this morning"))
            .child(Alert::new("lost", "The server does not answer").tone(Tone::Error).text("Your changes are kept here."))
    }
}
// end
// part: dialog
struct Ask {
    dialog: Entity<DialogState>,
    name: Entity<InputState>,
}
impl Ask {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self { dialog: cx.new(DialogState::new), name: cx.new(|cx| InputState::new(window, cx).default_value("Acme Refinery")) }
    }
}
impl Render for Ask {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let close = self.dialog.clone();
        div()
            .child(Button::new("new", "New order").icon(Icon::Plus).on_click(cx.listener(|this, _, window, cx| {
                this.dialog.update(cx, |dialog, cx| dialog.open(window, cx));
            })))
            .child(
                Dialog::new(&self.dialog, "New order")
                    .text("It is due in two weeks. You can change that later.")
                    .child(TextInput::new(&self.name).label("Customer"))
                    // Enter in the field. `true` closes the dialog.
                    .on_confirm(|_, _| true)
                    .footer(
                        Button::new("cancel", "Cancel")
                            .variant(ButtonVariant::Outline)
                            .on_click(move |_, window, cx| close.update(cx, |dialog, cx| dialog.close(window, cx))),
                    )
                    .footer(Button::new("save", "Save order")),
            )
    }
}
// end
// part: popover
struct Filter {
    late: bool,
}
impl Render for Filter {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (this, late) = (cx.entity(), self.late);
        Popover::new("filter", Button::new("filter-button", "Filter").variant(ButtonVariant::Outline))
            .title("Show only")
            .text("The numbers follow at once.")
            .content(move |close, _, _| {
                div()
                    .mt(px(12.))
                    .flex()
                    .flex_col()
                    .items_start()
                    .gap(px(14.))
                    .child(Checkbox::new("late", "Orders that are late").on(late).on_change(move |on, _, cx| {
                        this.update(cx, |this, cx| {
                            this.late = *on;
                            cx.notify();
                        })
                    }))
                    .child(
                        Button::new("done", "Done")
                            .size(ButtonSize::Small)
                            .on_click(move |_, window, cx| close(window, cx)),
                    )
            })
    }
}
// end
// part: menu
struct More {
    due: bool,
    last: SharedString,
}
impl Render for More {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let this = cx.entity();
        let set = move |change: fn(&mut More)| {
            let this = this.clone();
            move |_: &mut Window, cx: &mut App| {
                this.update(cx, |this, cx| {
                    change(this);
                    cx.notify();
                })
            }
        };
        Menu::new("more", IconButton::new("more-button", Icon::Dots, "More").variant(ButtonVariant::Outline))
            .item(MenuItem::new("Open").icon(Icon::File).keys("Enter").on_click(set(|this| this.last = "open".into())))
            .item(MenuItem::new("Copy").icon(Icon::Copy).keys("Ctrl+C").on_click(set(|this| this.last = "copy".into())))
            .item(MenuItem::new("Send again").icon(Icon::Truck).disabled(true))
            .line()
            .label("Columns")
            .item(MenuItem::check("Due date", self.due).on_click(set(|this| this.due = !this.due)))
            .line()
            .item(MenuItem::new("Delete").icon(Icon::Trash).danger().on_click(set(|this| this.last = "delete".into())))
    }
}
// end
// part: tooltip
struct Hint;
impl Render for Hint {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .pl(px(66.))
            .child(Tooltip::new("copy-tip", "Copy the number", IconButton::new("copy", Icon::Copy, "Copy the number")).keys("Ctrl+C"))
    }
}
// end
// part: tabs
struct Sides {
    side: SharedString,
}
impl Render for Sides {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let this = cx.entity();
        let text = match self.side.as_ref() {
            "goods" => "36 pipes of 6 inch, in 3 bundles.",
            "papers" => "The mill certificate and the packing list.",
            _ => "Nobody has written yet.",
        };
        div()
            .flex()
            .flex_col()
            .gap(px(12.))
            .child(
                Tabs::new("order", self.side.clone())
                    .tab(Tab::new("goods", "Goods").icon(Icon::Box))
                    .tab(Tab::new("papers", "Papers").icon(Icon::File))
                    .tab(Tab::new("talk", "Remarks").icon(Icon::Message))
                    .on_change(move |side, _, cx| {
                        this.update(cx, |this, cx| {
                            this.side = side.clone();
                            cx.notify();
                        })
                    }),
            )
            .child(text)
    }
}
// end
// part: list
const CUSTOMERS: usize = 100_000;
struct Customers {
    list: Entity<ListState>,
    page: usize,
    size: usize,
}
impl Customers {
    fn new(cx: &mut Context<Self>) -> Self {
        Self { list: cx.new(|cx| ListState::new(10, cx)), page: 1, size: 10 }
    }
    /// The list holds the lines of one page and no more.
    fn turn(&mut self, page: usize, cx: &mut Context<Self>) {
        self.page = page;
        let lines = page_rows(page, CUSTOMERS, self.size).len();
        self.list.update(cx, |list, cx| list.start(lines, cx));
        cx.notify();
    }
}
impl Render for Customers {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let first = page_rows(self.page, CUSTOMERS, self.size).start;
        let list = List::new(&self.list, "Customers", move |line, _, _| {
            let number = first + line + 1;
            let open = Badge::new((number % 7).to_string());
            ListLine::new(format!("Customer {number}")).icon(Icon::Users).note("Open orders").end(open)
        })
        .on_choose(move |line, _, _| println!("customer {}", first + line + 1));
        let pages = Pagination::new("pages", self.page, CUSTOMERS, self.size)
            .noun("customers")
            .on_page(cx.processor(|this, page, _, cx| this.turn(page, cx)))
            .on_size(cx.processor(|this, size, _, cx| {
                this.size = size;
                this.turn(1, cx);
            }));
        // A list fills what it stands in, so it needs a height: here ten lines. More of them on a page scroll.
        let high = Theme::of(cx).metrics.h_item * 10.;
        div().flex().flex_col().gap(px(12.)).w(px(700.)).child(div().h(high).child(list)).child(pages)
    }
}
// end
// part: table
struct Orders {
    list: Entity<ListState>,
    way: Option<Sort>,
    page: usize,
    size: usize,
}
impl Orders {
    fn new(cx: &mut Context<Self>) -> Self {
        Self { list: cx.new(|cx| ListState::new(10, cx)), way: None, page: 1, size: 10 }
    }
    /// The list holds the rows of one page and no more.
    fn turn(&mut self, page: usize, cx: &mut Context<Self>) {
        self.page = page;
        let rows = page_rows(page, 100_000, self.size).len();
        self.list.update(cx, |list, cx| list.start(rows, cx));
        cx.notify();
    }
}
impl Render for Orders {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (this, way) = (cx.entity(), self.way);
        let first = page_rows(self.page, 100_000, self.size).start;
        let pages = Pagination::new("pages", self.page, 100_000, self.size)
            .noun("orders")
            .on_page(cx.processor(|this, page, _, cx| this.turn(page, cx)))
            .on_size(cx.processor(|this, size, _, cx| {
                this.size = size;
                this.turn(1, cx);
            }));
        let table = Table::new(&self.list, "Orders", move |row, column, _, _| {
            let number = if way == Some(Sort::Down) { 100_000 - first - row } else { first + row + 1 };
            match column {
                0 => format!("SO-{number}").into_any_element(),
                1 => ["Acme Refinery", "Contoso Water", "Fabrikam Power"][number % 3].into_any_element(),
                2 => format!("{:.1}", (number * 37 % 190) as f32 / 10.).into_any_element(),
                _ if number % 4 == 0 => Badge::new("Late").dot().variant(BadgeVariant::Destructive).into_any_element(),
                _ => Badge::new("Sent").dot().variant(BadgeVariant::Success).into_any_element(),
            }
        })
        .top()
        .pages(pages)
        .column(Column::new("Order").width(px(140.)).sort(way))
        .column(Column::new("Customer"))
        .column(Column::new("Tons").width(px(90.)).end())
        .column(Column::new("State").width(px(120.)))
        .on_sort(move |_, _, cx| {
            this.update(cx, |this, cx| {
                this.way = if this.way == Some(Sort::Up) { Some(Sort::Down) } else { Some(Sort::Up) };
                this.turn(1, cx);
            })
        })
        .on_choose(move |row, _, _| println!("row {}", first + row + 1));
        // A table fills what it stands in, so it needs a height: here ten rows, the head and the pages.
        let high = Theme::of(cx).metrics.h_row * 11. + px(52.);
        div().flex().w(px(700.)).h(high).child(Card::new().flush().fill().child(table))
    }
}
// end
// part: pagination
struct Pages {
    page: usize,
    size: usize,
}
impl Render for Pages {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w_full().max_w(px(672.)).child(
            Pagination::new("pages", self.page, 287, self.size)
                .noun("orders")
                .on_page(cx.processor(|this, page, _, cx| {
                    this.page = page;
                    cx.notify();
                }))
                .on_size(cx.processor(|this, size, _, cx| {
                    (this.page, this.size) = (1, size);
                    cx.notify();
                })),
        )
    }
}
// end
// part: progress
struct Upload;
impl Render for Upload {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(px(16.))
            .w(px(360.))
            .child(Progress::new("upload", "Sending the papers").value(0.62))
            .child(Progress::new("rows", "Reading the orders").value(0.375).words("3 of 8"))
            .child(Progress::new("wait", "Waiting for the server"))
    }
}
// end
// part: spinner
struct Wait;
impl Render for Wait {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .items_center()
            .gap(px(10.))
            .child(Spinner::new("wait").label("Reading the orders"))
            .child("Reading the orders")
    }
}
// end
// part: toast
struct SendOrder;
impl Render for SendOrder {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        Button::new("send", "Send order").on_click(|_, window, cx| {
            ui::toast(Toast::new("The papers are ready").tone(Tone::Info), window, cx);
            ui::toast(
                Toast::new("Order sent")
                    .text("SO-1042 is on the road.")
                    .tone(Tone::Success)
                    .action("Undo", |_, _| println!("undone")),
                window,
                cx,
            );
        })
    }
}
// end
// part: sidebar
struct Frame {
    page: SharedString,
    narrow: bool,
}
impl Render for Frame {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let fold = cx.entity();
        let item = |id: &'static str, name: &'static str, icon: Icon| {
            let this = cx.entity();
            SidebarItem::new(id, name, icon).active(self.page == id).on_click(move |_, cx| {
                this.update(cx, |this, cx| {
                    this.page = id.into();
                    cx.notify();
                })
            })
        };
        div().h(px(330.)).child(
            Sidebar::new("pages", "Pages")
                .narrow(self.narrow)
                .group("Work")
                .item(item("orders", "Orders", Icon::Truck).badge("12"))
                .item(item("customers", "Customers", Icon::Users))
                .item(item("calendar", "Calendar", Icon::Calendar))
                .group("Office")
                .item(item("settings", "Settings", Icon::Settings))
                .on_fold(move |_, cx| {
                    fold.update(cx, |this, cx| {
                        this.narrow = !this.narrow;
                        cx.notify();
                    })
                }),
        )
    }
}
// end
#[allow(dead_code)]
// part: title-bar
struct WithBar;
impl Render for WithBar {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .flex()
            .flex_col()
            .child(TitleBar::new("Orders").child(IconButton::new("search", Icon::Search, "Search").size(ButtonSize::Small)))
            .child(div().p(px(24.)).child("The page"))
    }
}
// Open the window so that the bar of the system makes room for it:
// ui::open(ui::own_title_bar(WindowOptions::default()), cx, |_, cx| cx.new(|_| WithBar)).detach_and_log_err(cx);
// end

/// The same with the buttons it has in a window: without a screen no system is there to ask for them.
struct BarInWindow;
impl Render for BarInWindow {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let search = IconButton::new("search", Icon::Search, "Search").size(ButtonSize::Small);
        div()
            .size_full()
            .flex()
            .flex_col()
            .child(TitleBar::new("Orders").buttons(true).child(search))
            .child(div().p(px(24.)).child("The page"))
    }
}
/// What some parts need before there is something to see.
fn open_for_picture(s: &mut Shots, name: &str) {
    match name {
        "alert-dialog" | "drawer" | "command" => s.press(80., 48.),
        "menubar" => s.press(56., 48.),
        "shutter-dialog" => {
            s.press(80., 48.);
            s.settle(16);
        }
        "navigation-menu" => s.press(70., 48.),
        "context-menu" => {
            s.right(120., 70.);
            s.settle(12);
        }
        "combobox" => s.press(200., 48.),
        "autocomplete" => {
            s.press(150., 48.);
            s.keys("a");
        }
        "date-picker" => s.press(150., 100.),
        "user-menu" => s.press(46., 46.),
        "lightbox" => {
            s.press(110., 48.);
            s.settle(12);
        }
        "preview-card" => {
            s.over(285., 38.);
            s.settle(24);
        }
        // The wheels have come to rest.
        "count-up" => s.settle(60),
        "story-player" => {
            s.keys("tab enter");
            s.settle(40);
        }
        "card-inspector" => {
            s.keys("tab enter");
            s.settle(90);
        }
        _ => return,
    }
    s.settle(8);
}
struct Held(gpui::AnyView);
impl Render for Held {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        self.0.clone()
    }
}
/// Something in the middle of a window, as on a page.
struct Middle<V>(Entity<V>);
impl<V: Render> Render for Middle<V> {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().size_full().p(px(28.)).child(div().flex().child(self.0.clone()))
    }
}
struct Maker {
    cx: gpui::HeadlessAppContext,
    to: String,
    looks: Vec<(StyleId, Mode)>,
}
impl Maker {
    /// Draws the part in each look, after `act` has done something with it, and gives its view back to look into.
    fn part<V: Render>(
        &mut self,
        name: &str,
        size: (f32, f32),
        make: impl FnOnce(&mut Window, &mut App) -> Entity<V>,
        act: impl Fn(&mut Shots),
    ) -> Entity<V> {
        let mut inside = None;
        let (mut s, _) = Shots::open(&mut self.cx, &self.to, size, |window, cx| {
            let view = make(window, cx);
            inside = Some(view.clone());
            cx.new(|_| Middle(view))
        });
        act(&mut s);
        for (style, mode) in &self.looks {
            s.cx.update(|cx| ui::theme::change(cx, |look| (look.style, look.mode) = (*style, *mode)));
            s.settle(14);
            s.save(&format!("{name}-{}-{}", style.id(), if *mode == Mode::Dark { "dark" } else { "light" }));
        }
        s.cx.update(|cx| ui::theme::change(cx, |look| *look = Look { mode: Mode::Light, ..Look::default() }));
        inside.expect("the view")
    }
}
static WRONG: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
/// What stands there and what should. All of them are looked at before it ends as wrong.
fn is<T: PartialEq + std::fmt::Debug>(what: &str, now: T, then: T) {
    if now == then {
        return println!("good {what}");
    }
    println!("BAD  {what}: {now:?}, not {then:?}");
    WRONG.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
}
const NOTHING: fn(&mut Shots) = |_| {};

fn main() {
    let mut args = std::env::args().skip(1);
    let to = args.next().unwrap_or_else(|| ".".into());
    let styles = args.next().unwrap_or_else(|| "lobby".into());
    std::fs::create_dir_all(&to).expect("the folder");
    let looks = styles.split(',').map(|id| StyleId::from_id(id).unwrap_or_else(|| panic!("no style {id}"))).flat_map(|s| [(s, Mode::Light), (s, Mode::Dark)]).collect();
    let mut m = Maker { cx: headless(), to, looks };
    // `ONLY=tag,kbd` draws those alone, without the work below.
    let only = std::env::var("ONLY").ok();
    for one in everyday::demos() {
        if only.as_ref().is_none_or(|o| o.split(',').any(|o| o == one.name)) {
            m.part(one.name, one.size, |window, cx| {
                let view = (one.make)(window, cx);
                cx.new(|_| Held(view))
            }, |s| open_for_picture(s, one.name));
        }
    }
    if only.is_some() {
        return;
    }

    m.part("button", (830., 100.), |_, cx| cx.new(|_| Buttons { sent: 0 }), NOTHING);
    m.part("icon-button", (260., 100.), |_, cx| cx.new(|_| Tools), NOTHING);
    m.part("text-input", (376., 150.), |window, cx| cx.new(|cx| Name::new(window, cx)), NOTHING);
    m.part("checkbox", (260., 180.), |_, cx| cx.new(|_| Papers { list: true, seal: false }), NOTHING);
    m.part("switch", (340., 160.), |_, cx| cx.new(|_| Tell { late: true }), NOTHING);
    m.part("card", (436., 230.), |_, cx| cx.new(|_| OneOrder), NOTHING);
    m.part("badge", (620., 90.), |_, cx| cx.new(|_| States), NOTHING);
    m.part("alert", (576., 320.), |_, cx| cx.new(|_| News { shown: true }), NOTHING);
    m.part("tabs", (460., 150.), |_, cx| cx.new(|_| Sides { side: "goods".into() }), NOTHING);
    m.part("progress", (416., 220.), |_, cx| cx.new(|_| Upload), NOTHING);
    m.part("spinner", (230., 80.), |_, cx| cx.new(|_| Wait), NOTHING);

    // Pressing the words ticks the box.
    let papers = m.part("work-checkbox", (260., 180.), |_, cx| cx.new(|_| Papers { list: true, seal: false }), |s| s.press(120., 39.));
    is("a press on some chooses all", m.cx.update(|cx| (papers.read(cx).list, papers.read(cx).seal)), (true, true));

    // Tab goes into the group, and the arrow keys go on from there, past what cannot be chosen.
    let way = m.part("radio-group", (300., 210.), |_, cx| cx.new(|_| Way { way: "road".into() }), |s| s.keys("tab down"));
    is("down chooses the next one of a group", m.cx.update(|cx| way.read(cx).way.to_string()), "sea".into());

    // Down opens the list on what is chosen, down goes on, a letter jumps, Enter takes it.
    let carrier = m.part("select", (400., 250.), |_, cx| cx.new(|_| Carrier { carrier: "north".into() }), |s| s.keys("tab down down"));
    is("nothing is chosen before Enter", m.cx.update(|cx| carrier.read(cx).carrier.to_string()), "north".into());
    let carrier = m.part("work-select", (400., 250.), |_, cx| cx.new(|_| Carrier { carrier: "north".into() }), |s| s.keys("tab enter b enter"));
    is("a letter and Enter choose", m.cx.update(|cx| carrier.read(cx).carrier.to_string()), "harbor".into());
    let carrier = m.part("work-select-hand", (400., 250.), |_, cx| cx.new(|_| Carrier { carrier: "north".into() }), |s| {
        s.press(100., 48.);
        s.press(100., 130.);
    });
    is("a press chooses", m.cx.update(|cx| carrier.read(cx).carrier.to_string()), "lake".into());

    // The dialog: a press opens it, the keys go into it, Enter in the field closes it and the button has the keys again.
    let ask = m.part("dialog", (640., 330.), |window, cx| cx.new(|cx| Ask::new(window, cx)), |s| s.press(80., 48.));
    is("a press opens the dialog", m.cx.update(|cx| ask.read(cx).dialog.read(cx).is_open()), true);
    let ask = m.part("work-dialog", (640., 330.), |window, cx| cx.new(|cx| Ask::new(window, cx)), |s| {
        s.keys("tab enter");
        s.settle(12);
        s.keys("x enter");
        s.settle(8);
    });
    is("Enter in the field closes the dialog", m.cx.update(|cx| ask.read(cx).dialog.read(cx).is_open()), false);
    // GPUI puts the cursor before what is there.
    is("the keys are in its first field at once", m.cx.update(|cx| ask.read(cx).name.read(cx).value().to_string()), "xAcme Refinery".into());
    let ask = m.part("work-dialog-escape", (640., 330.), |window, cx| cx.new(|cx| Ask::new(window, cx)), |s| {
        s.press(80., 48.);
        s.keys("escape");
        s.settle(8);
    });
    is("Escape closes the dialog", m.cx.update(|cx| ask.read(cx).dialog.read(cx).is_open()), false);

    let filter = m.part("popover", (360., 270.), |_, cx| cx.new(|_| Filter { late: false }), |s| {
        s.press(60., 48.);
        s.press(120., 160.);
    });
    is("a box in a popover can be ticked, and it stays open", m.cx.update(|cx| filter.read(cx).late), true);
    m.part("work-popover-closed", (360., 270.), |_, cx| cx.new(|_| Filter { late: false }), |s| {
        s.keys("tab enter");
        s.keys("escape");
        s.settle(6);
    });

    let more = m.part("menu", (320., 330.), |_, cx| cx.new(|_| More { due: true, last: "".into() }), |s| {
        s.press(48., 48.);
        s.over(100., 122.);
    });
    is("the pointer alone does nothing", m.cx.update(|cx| more.read(cx).last.to_string()), "".into());
    let more = m.part("work-menu", (320., 330.), |_, cx| cx.new(|_| More { due: true, last: "".into() }), |s| s.keys("tab enter down down enter"));
    is("down goes past what is off, Enter ticks", m.cx.update(|cx| more.read(cx).due), false);
    let more = m.part("work-menu-letter", (320., 330.), |_, cx| cx.new(|_| More { due: true, last: "".into() }), |s| s.keys("tab enter up enter"));
    is("up goes round to the last", m.cx.update(|cx| more.read(cx).last.to_string()), "delete".into());

    m.part("tooltip", (230., 130.), |_, cx| cx.new(|_| Hint), |s| {
        s.over(114., 48.);
        s.settle(14);
    });
    let list = m.part("list", (756., 460.), |_, cx| cx.new(Customers::new), |s| {
        s.press(150., 82.);
        s.over(5., 5.);
    });
    is("a press chooses the line", m.cx.update(|cx| list.read(cx).list.read(cx).chosen()), Some(1));
    let list = m.part("work-list-keys", (756., 460.), |_, cx| cx.new(Customers::new), |s| s.keys("tab end enter"));
    is("end and Enter take the last line of the page", m.cx.update(|cx| list.read(cx).list.read(cx).chosen()), Some(9));
    let list = m.part("work-list-page", (756., 460.), |_, cx| cx.new(Customers::new), |s| {
        s.press(150., 82.);
        s.press(712., 418.);
    });
    is("the arrow under the list goes on, and nothing is chosen there", m.cx.update(|cx| (list.read(cx).page, list.read(cx).list.read(cx).chosen())), (2, None));
    // Tab comes to the field for the size, then to the arrow back; the arrow keys go along the numbers.
    let pages = m.part("pagination", (728., 92.), |_, cx| cx.new(|_| Pages { page: 4, size: 25 }), NOTHING);
    is("nothing turns by itself", m.cx.update(|cx| pages.read(cx).page), 4);
    let pages = m.part("work-pagination-hand", (728., 92.), |_, cx| cx.new(|_| Pages { page: 4, size: 25 }), |s| s.press(684., 44.));
    is("a press on the arrow goes on", m.cx.update(|cx| pages.read(cx).page), 5);
    let pages = m.part("work-pagination-number", (728., 92.), |_, cx| cx.new(|_| Pages { page: 4, size: 25 }), |s| s.press(648., 44.));
    is("a press on the last number goes there", m.cx.update(|cx| pages.read(cx).page), 12);
    let pages = m.part("work-pagination-keys", (728., 92.), |_, cx| cx.new(|_| Pages { page: 4, size: 25 }), |s| s.keys("tab tab right right enter"));
    is("Tab, right, right and Enter go to page 2", m.cx.update(|cx| pages.read(cx).page), 2);
    let pages = m.part("work-pagination-tab", (728., 92.), |_, cx| cx.new(|_| Pages { page: 4, size: 25 }), |s| s.keys("tab tab tab tab tab enter"));
    is("Tab goes from number to number", m.cx.update(|cx| pages.read(cx).page), 3);
    let pages = m.part("work-pagination-end", (728., 92.), |_, cx| cx.new(|_| Pages { page: 10, size: 25 }), |s| {
        // The arrow is off on the last page and the keys are still on it: one Enter too many does nothing, and left goes back.
        s.keys("tab tab end enter enter enter left left enter");
    });
    is("from the last page the keys come back", m.cx.update(|cx| pages.read(cx).page), 11);
    let pages = m.part("work-pagination-size", (728., 300.), |_, cx| cx.new(|_| Pages { page: 4, size: 25 }), |s| s.keys("tab enter down enter"));
    is("another size begins at page 1", m.cx.update(|cx| (pages.read(cx).size, pages.read(cx).page)), (50, 1));
    m.part("work-pagination-narrow", (400., 92.), |_, cx| cx.new(|_| Pages { page: 4, size: 25 }), NOTHING);
    let table = m.part("table", (756., 636.), |_, cx| cx.new(Orders::new), |s| {
        s.press(150., 145.);
        s.over(5., 5.);
    });
    is("a press chooses the row", m.cx.update(|cx| table.read(cx).list.read(cx).chosen()), Some(1));
    let table = m.part("work-table", (756., 636.), |_, cx| cx.new(Orders::new), |s| {
        s.press(70., 48.);
        s.press(70., 48.);
        s.over(5., 5.);
        s.keys("tab end enter");
    });
    is("a second press turns the order round", m.cx.update(|cx| table.read(cx).way), Some(Sort::Down));
    is("end and Enter take the last row of the page", m.cx.update(|cx| table.read(cx).list.read(cx).chosen()), Some(9));
    let table = m.part("work-table-page", (756., 636.), |_, cx| cx.new(Orders::new), |s| {
        s.press(150., 145.);
        s.press(690., 581.);
    });
    is("the arrow under the table goes on, and nothing is chosen there", m.cx.update(|cx| (table.read(cx).page, table.read(cx).list.read(cx).chosen())), (2, None));

    // It goes after five seconds, so each look gets its own.
    let looks = m.looks.clone();
    for look in &looks {
        m.looks = vec![*look];
        m.part("toast", (460., 200.), |_, cx| cx.new(|_| SendOrder), |s| {
            s.press(80., 48.);
            s.over(5., 5.);
        });
    }
    m.looks = looks;
    m.part("work-toast-over", (460., 230.), |_, cx| cx.new(|_| SendOrder), |s| {
        s.press(80., 48.);
        s.over(250., 180.);
    });
    let frame = m.part("sidebar", (300., 386.), |_, cx| cx.new(|_| Frame { page: "orders".into(), narrow: false }), NOTHING);
    is("the sidebar is wide", m.cx.update(|cx| frame.read(cx).narrow), false);
    let frame = m.part("work-sidebar-fold", (300., 386.), |_, cx| cx.new(|_| Frame { page: "orders".into(), narrow: false }), |s| s.press(100., 328.));
    is("a press at the foot folds it", m.cx.update(|cx| frame.read(cx).narrow), true);
    m.part("sidebar-narrow", (300., 386.), |_, cx| cx.new(|_| Frame { page: "orders".into(), narrow: true }), NOTHING);
    m.part("title-bar", (560., 150.), |_, cx| cx.new(|_| BarInWindow), NOTHING);
    // The newer parts, by their keys.
    macro_rules! kept {
        ($name:expr, $value:expr, $draw:path, $keys:expr) => {{
            let view = m.part(concat!("work-", $name), (476., 260.), |_, cx| cx.new(|_| checks::Kept::new($value, $draw)), |s| s.keys($keys));
            m.cx.update(|cx| view.read(cx).value.clone())
        }};
    }
    let open = kept!("accordion", Vec::<SharedString>::new(), checks::accordion, "tab enter");
    is("Enter opens a question", open, vec![SharedString::from("when")]);
    is("Enter turns a toggle on", kept!("toggle", false, checks::toggle, "tab enter"), true);
    is("right chooses the next segment", kept!("segments", SharedString::from("road"), checks::segments, "tab right"), "sea".into());
    is("right moves the thumb a step", kept!("slider", 50., checks::slider, "tab right"), 55.);
    let liked = kept!("reactions", vec![Reaction { emoji: "👍".into(), count: 3, mine: true }], checks::reactions, "tab enter");
    is("Enter takes my reaction back", (liked[0].count, liked[0].mine), (2, false));
    is("right goes to the next slide", kept!("carousel", 0, checks::carousel, "tab right"), 1);
    let day = |d| Date::new(2027, 1, d);
    let moved = kept!("gantt", vec![Task::new("draw", "Drawings", day(4), day(8))], checks::plan, "tab right");
    is("right moves a task a day", moved[0].start, day(5));
    loaders_work::shoot(&mut m);
    keys_work::shoot(&mut m);
    dials_work::shoot(&mut m);
    shows_work::shoot(&mut m);
    println!("all parts drawn");
    assert_eq!(WRONG.load(std::sync::atomic::Ordering::Relaxed), 0, "wrong");
}
