//! The views of the controls, the menus and the pickers. The docs show the code between each two marks.
use super::demo::Demo;
use gpui::prelude::*;
use gpui::{AnyElement, Context, Entity, SharedString, Window, div, px};
use paradise_gpui::*;

// part: slider
struct Load {
    tons: f32,
    window: (f32, f32),
}
impl Render for Load {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .w(px(320.))
            .flex()
            .flex_col()
            .gap(px(16.))
            .child(
                Slider::new("tons", "Load of the truck")
                    .value(self.tons)
                    .ends(0., 24.)
                    .step(0.5)
                    .words(|v| format!("{v} t").into())
                    .on_change(cx.listener(|this, v: &Vec<f32>, _, cx| {
                        this.tons = v[0];
                        cx.notify();
                    })),
            )
            .child(
                Slider::new("window", "Arrival, hour of day")
                    .range(self.window.0, self.window.1)
                    .ends(0., 24.)
                    .on_change(cx.listener(|this, v: &Vec<f32>, _, cx| {
                        this.window = (v[0], v[1]);
                        cx.notify();
                    })),
            )
    }
}
// end
// part: textarea
struct Remark {
    note: Entity<TextareaState>,
}
impl Remark {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let note = cx.new(|cx| {
            TextareaState::new(window, cx)
                .auto_grow(3, 8)
                .default_value("Call the gate before you come.\nThe crane is free after ten.")
        });
        Self { note }
    }
}
impl Render for Remark {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().w(px(360.)).child(Textarea::new(&self.note).label("Remark for the driver"))
    }
}
// end
// part: alert-dialog
struct Delete {
    ask: Entity<DialogState>,
}
impl Delete {
    fn new(_: &mut Window, cx: &mut Context<Self>) -> Self {
        Self { ask: cx.new(DialogState::new) }
    }
}
impl Render for Delete {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .child(
                Button::new("delete", "Delete order")
                    .variant(ButtonVariant::Destructive)
                    .on_click(cx.listener(|this, _, window, cx| this.ask.update(cx, |d, cx| d.open(window, cx)))),
            )
            .child(
                AlertDialog::new(&self.ask, "Delete SO-1042?", "Delete order")
                    .text("The order and its papers are gone for good.")
                    .icon(Icon::Trash)
                    .danger()
                    .on_action(|_, _| println!("deleted")),
            )
    }
}
// end
// part: drawer
struct Details {
    panel: Entity<DialogState>,
}
impl Details {
    fn new(_: &mut Window, cx: &mut Context<Self>) -> Self {
        Self { panel: cx.new(DialogState::new) }
    }
}
impl Render for Details {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let close = self.panel.clone();
        div()
            .child(
                Button::new("open", "Show the order")
                    .variant(ButtonVariant::Outline)
                    .on_click(cx.listener(|this, _, window, cx| this.panel.update(cx, |d, cx| d.open(window, cx)))),
            )
            .child(
                Drawer::new(&self.panel, "SO-1042")
                    .text("Acme Refinery")
                    .child(DescriptionList::new().item("Due", "28 December").item("Weight", "12.4 t"))
                    .footer(Button::new("done", "Done").on_click(move |_, window, cx| close.update(cx, |d, cx| d.close(window, cx)))),
            )
    }
}
// end
// part: context-menu
fn area() -> AnyElement {
    ContextMenu::new("order")
        .child(
            div()
                .w(px(240.))
                .h(px(96.))
                .flex()
                .items_center()
                .justify_center()
                .border_1()
                .border_dashed()
                .border_color(gpui::rgb(0x9a948a))
                .rounded(px(8.))
                .child("Press the right button here"),
        )
        .item(MenuItem::new("Open").icon(Icon::File))
        .item(MenuItem::new("Copy").icon(Icon::Copy).keys("Ctrl+C"))
        .line()
        .item(MenuItem::new("Delete").icon(Icon::Trash).danger())
        .into_any_element()
}
// end
// part: toolbar
struct Tools {
    bold: bool,
}
impl Render for Tools {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        Toolbar::new("tools", "Tools for the list")
            .child(IconButton::new("add", Icon::Plus, "Add").size(ButtonSize::Small))
            .child(IconButton::new("copy", Icon::Copy, "Copy").size(ButtonSize::Small))
            .line()
            .child(Toggle::new("wrap", "Wrap lines").icon_only(Icon::TextWrap).small().on(self.bold).on_change(cx.listener(
                |this, on, _, cx| {
                    this.bold = *on;
                    cx.notify();
                },
            )))
            .line()
            .child(Button::new("export", "Export").icon(Icon::Download).size(ButtonSize::Small).variant(ButtonVariant::Ghost))
    }
}
// end
// part: scroll-area
fn long_list() -> AnyElement {
    div()
        .w(px(260.))
        .h(px(200.))
        .border_1()
        .border_color(gpui::rgb(0x9a948a))
        .rounded(px(8.))
        .child(
            ScrollArea::new("lines").label("Orders").child(
                div().flex().flex_col().gap(px(8.)).p(px(12.)).children((1042..1070).map(|n| format!("SO-{n}"))),
            ),
        )
        .into_any_element()
}
// end
// part: menubar
fn bar() -> AnyElement {
    let word = |id: &'static str, name: &'static str| {
        Button::new(id, name).size(ButtonSize::Small).variant(ButtonVariant::Ghost)
    };
    Menubar::new("bar")
        .menu(
            Menu::new("file", word("file-button", "File"))
                .item(MenuItem::new("New order").keys("Ctrl+N"))
                .item(MenuItem::new("Open").keys("Ctrl+O")),
        )
        .menu(Menu::new("edit", word("edit-button", "Edit")).item(MenuItem::new("Copy").keys("Ctrl+C")))
        .menu(Menu::new("view", word("view-button", "View")).item(MenuItem::check("Due date", true)))
        .into_any_element()
}
// end
// part: navigation-menu
fn navigation() -> AnyElement {
    NavigationMenu::new("site")
        .panel(
            "Work",
            [
                NavCard::new("Orders", "What is on the road and what waits.", |_, _| println!("orders")).icon(Icon::Truck),
                NavCard::new("Customers", "Who ordered, and what.", |_, _| println!("customers")).icon(Icon::Users),
            ],
        )
        .link("Calendar", true, |_, _| {})
        .link("Settings", false, |_, _| {})
        .into_any_element()
}
// end
// part: command
struct Palette {
    open: Entity<DialogState>,
    query: Entity<InputState>,
}
impl Palette {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self { open: cx.new(DialogState::new), query: cx.new(|cx| InputState::new(window, cx).placeholder("Search pages and actions")) }
    }
}
impl Render for Palette {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .child(
                Button::new("open", "Search")
                    .icon(Icon::Search)
                    .variant(ButtonVariant::Outline)
                    .on_click(cx.listener(|this, _, window, cx| Command::open(&this.open, &this.query, window, cx))),
            )
            .child(
                Command::new(&self.open, &self.query)
                    .group(
                        "Pages",
                        [
                            CommandLine::new("Orders", |_, _| println!("orders")).icon(Icon::Truck),
                            CommandLine::new("Customers", |_, _| println!("customers")).icon(Icon::Users),
                        ],
                    )
                    .group(
                        "Actions",
                        [CommandLine::new("New order", |_, _| println!("new")).icon(Icon::Plus).keys("Ctrl+N")],
                    ),
            )
    }
}
// end
// part: combobox
struct Carriers {
    words: Entity<InputState>,
    chips: Entity<InputState>,
    one: Vec<SharedString>,
    many: Vec<SharedString>,
}
impl Carriers {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            words: cx.new(|cx| InputState::new(window, cx).placeholder("Choose a carrier")),
            chips: cx.new(|cx| InputState::new(window, cx).placeholder("Add")),
            one: vec![],
            many: vec!["north".into(), "lake".into()],
        }
    }
}
impl Render for Carriers {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let choices = |one: Combobox| {
            one.choice(Choice::new("north", "Northwind Road").note("2 days"))
                .choice(Choice::new("lake", "Lakeview Freight").note("3 days"))
                .choice(Choice::new("harbor", "Blue Harbor Lines").note("9 days"))
        };
        div()
            .w(px(360.))
            .flex()
            .flex_col()
            .gap(px(12.))
            .child(choices(Combobox::new("one", &self.words, "Carrier")).chosen(self.one.clone()).on_change(cx.listener(
                |this, v: &Vec<SharedString>, _, cx| {
                    this.one = v.clone();
                    cx.notify();
                },
            )))
            .child(choices(Combobox::new("many", &self.chips, "Carriers")).many().chosen(self.many.clone()).on_change(
                cx.listener(|this, v: &Vec<SharedString>, _, cx| {
                    this.many = v.clone();
                    cx.notify();
                }),
            ))
    }
}
// end
// part: autocomplete
struct Towns {
    words: Entity<InputState>,
}
impl Towns {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self { words: cx.new(|cx| InputState::new(window, cx).placeholder("Where to?")) }
    }
}
impl Render for Towns {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().w(px(320.)).child(
            Autocomplete::new("where", &self.words, "Delivery address")
                .icon(Icon::Search)
                .heading("Used before")
                .suggestions(["North gate", "Harbour yard", "Warehouse two"]),
        )
    }
}
// end
// part: calendar
struct Days {
    day: Option<Date>,
}
impl Render for Days {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        Calendar::new("days")
            .today(Date::new(2027, 1, 12))
            .chosen(self.day)
            .disabled_days(|day| day.weekday() == 6)
            .on_choose(cx.listener(|this, day, _, cx| {
                this.day = Some(*day);
                cx.notify();
            }))
    }
}
// end
// part: date-picker
struct Due {
    day: Option<(Date, Option<Date>)>,
    span: Option<(Date, Option<Date>)>,
}
impl Render for Due {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let today = Date::new(2027, 1, 12);
        div()
            .w(px(300.))
            .flex()
            .flex_col()
            .gap(px(12.))
            .child(
                DatePicker::new("due", "Due date")
                    .today(today)
                    .value(self.day.map(|d| d.0))
                    .on_change(cx.listener(|this, day, _, cx| {
                        this.day = *day;
                        cx.notify();
                    })),
            )
            .child(DatePicker::new("span", "Period").today(today).range(self.span).on_change(cx.listener(
                |this, span, _, cx| {
                    this.span = *span;
                    cx.notify();
                },
            )))
    }
}
// end
// part: time-field
struct Arrival {
    at: Entity<InputState>,
}
impl Arrival {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self { at: cx.new(|cx| InputState::new(window, cx).default_value("07:30")) }
    }
}
impl Render for Arrival {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        TimeField::new(&self.at, "Arrival").zone("WIB")
    }
}
// end
// part: form
struct NewOrder {
    customer: Entity<InputState>,
    wrong: bool,
}
impl NewOrder {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self { customer: cx.new(|cx| InputState::new(window, cx).placeholder("Name of the customer")), wrong: true }
    }
    fn send(&mut self, cx: &mut Context<Self>) {
        self.wrong = self.customer.read(cx).value().is_empty();
        cx.notify();
    }
}
impl Render for NewOrder {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let this = cx.entity();
        div().w(px(340.)).child(
            Form::new("order")
                .child(
                    Field::new("customer")
                        .label("Customer")
                        .error(self.wrong.then_some("Say who it is for."))
                        .child(TextInput::new(&self.customer).label("Customer").invalid(self.wrong)),
                )
                .on_submit(move |_, cx| this.update(cx, |this, cx| this.send(cx)))
                .action(Button::new("cancel", "Cancel").variant(ButtonVariant::Outline))
                .action(Button::new("save", "Save order").on_click(cx.listener(|this, _, _, cx| this.send(cx)))),
        )
    }
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::new("slider", (376., 190.), |_, _| Load { tons: 12.5, window: (8., 17.) }),
        Demo::new("textarea", (416., 150.), Remark::new),
        Demo::new("alert-dialog", (640., 320.), Delete::new),
        Demo::new("drawer", (760., 360.), Details::new),
        Demo::still("context-menu", (420., 260.), area),
        Demo::new("toolbar", (400., 100.), |_, _| Tools { bold: true }),
        Demo::still("scroll-area", (316., 256.), long_list),
        Demo::still("menubar", (360., 190.), bar),
        Demo::still("navigation-menu", (620., 210.), navigation),
        Demo::new("command", (700., 440.), Palette::new),
        Demo::new("combobox", (416., 300.), Carriers::new),
        Demo::new("autocomplete", (376., 250.), Towns::new),
        Demo::new("calendar", (340., 390.), |_, _| Days { day: Some(Date::new(2027, 1, 20)) }),
        Demo::new("date-picker", (620., 420.), |_, _| Due {
            day: None,
            span: Some((Date::new(2027, 1, 4), Some(Date::new(2027, 1, 8)))),
        }),
        Demo::new("time-field", (220., 95.), Arrival::new),
        Demo::new("form", (396., 220.), NewOrder::new),
    ]
}
