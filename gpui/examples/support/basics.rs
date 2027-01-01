//! The views of the small parts. The docs show the code between each two marks.
use super::demo::Demo;
use gpui::prelude::*;
use gpui::{AnyElement, Context, Entity, SharedString, Window, div, px};
use paradise_gpui::*;

// part: accordion
struct Questions {
    open: Vec<SharedString>,
}
impl Render for Questions {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(420.)).child(
            Accordion::new("questions")
                .open(self.open.clone())
                .item(
                    AccordionItem::new("when", "When is it due?")
                        .icon(Icon::Calendar)
                        .child("Two weeks after you send it. The date stands on the order."),
                )
                .item(AccordionItem::new("papers", "Which papers come with it?").icon(Icon::File).child("A packing list."))
                .item(AccordionItem::new("old", "Orders of last year").icon(Icon::Box).disabled(true))
                .on_change(cx.listener(|this, open: &Vec<SharedString>, _, cx| {
                    this.open = open.clone();
                    cx.notify();
                })),
        )
    }
}
// end
// part: avatar
fn faces() -> AnyElement {
    let row = || div().flex().items_center().gap(px(16.));
    div()
        .flex()
        .flex_col()
        .gap(px(16.))
        .child(
            row()
                .child(Avatar::new("Dana Reed").size(AvatarSize::Small))
                .child(Avatar::new("Alex Moor").status(true))
                .child(Avatar::new("Sam Lake").size(AvatarSize::Large).status(false))
                .child(Avatar::new("Robin Vale").size(AvatarSize::Huge)),
        )
        .child(AvatarGroup::new(["Dana Reed", "Alex Moor", "Sam Lake", "Robin Vale", "Kit Hollow", "Ash Field"]).max(4))
        .into_any_element()
}
// end
// part: breadcrumb
fn trail() -> AnyElement {
    Breadcrumb::new("trail")
        .link("Orders", |_, _| println!("orders"))
        .link("Acme Refinery", |_, _| println!("customer"))
        .page("SO-1042")
        .into_any_element()
}
// end
// part: empty
fn nothing() -> AnyElement {
    div()
        .w(px(420.))
        .child(
            Empty::new("No orders yet")
                .text("An order you make stands here until it is delivered.")
                .child(Button::new("new", "New order").icon(Icon::Plus))
                .child(Button::new("bring", "Bring a list in").variant(ButtonVariant::Outline)),
        )
        .into_any_element()
}
// end
// part: field
struct Questionnaire {
    name: Entity<InputState>,
    mail: Entity<InputState>,
}
impl Questionnaire {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            name: cx.new(|cx| InputState::new(window, cx).placeholder("Name of the customer")),
            mail: cx.new(|cx| InputState::new(window, cx).default_value("name@")),
        }
    }
}
impl Render for Questionnaire {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().w(px(340.)).child(
            FieldSet::new("Who it is for")
                .child(
                    Field::new("name")
                        .label("Customer")
                        .help("As it stands on the papers.")
                        .child(TextInput::new(&self.name).label("Customer")),
                )
                .child(
                    Field::new("mail")
                        .label("Email")
                        .optional()
                        .error(Some("There is nothing after the @."))
                        .child(TextInput::new(&self.mail).label("Email").invalid(true)),
                ),
        )
    }
}
// end
// part: skeleton
fn waiting() -> AnyElement {
    div()
        .w(px(320.))
        .flex()
        .items_center()
        .gap(px(12.))
        .child(Skeleton::new().circle(px(48.)))
        .child(
            div()
                .flex_1()
                .flex()
                .flex_col()
                .gap(px(8.))
                .child(Skeleton::new())
                .child(Skeleton::new().share(0.6)),
        )
        .into_any_element()
}
// end
// part: separator
fn lines() -> AnyElement {
    div()
        .w(px(320.))
        .flex()
        .flex_col()
        .gap(px(12.))
        .child("36 pipes of 6 inch")
        .child(Separator::new())
        .child(div().flex().gap(px(12.)).child("12.4 tons").child(Separator::new().upright()).child("3 bundles"))
        .child(Separator::new().label("or"))
        .child("Nothing else")
        .into_any_element()
}
// end
// part: kbd
fn keys() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(16.))
        .child(Kbd::new("Esc"))
        .child(Kbd::new("Enter"))
        .child(Kbd::keys(["Ctrl", "K"]))
        .child(Kbd::keys(["Ctrl", "Shift", "P"]))
        .into_any_element()
}
// end
// part: link
fn links() -> AnyElement {
    div()
        .flex()
        .gap(px(20.))
        .child(Link::new("order", "Open the order").on_click(|_, _| println!("order")))
        .child(Link::new("who", "Acme Refinery").quiet().on_click(|_, _| println!("customer")))
        .child(Link::new("site", "Our page").href("https://example.com"))
        .into_any_element()
}
// end
// part: tag
struct Chosen {
    tags: Vec<&'static str>,
}
impl Render for Chosen {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let tags = self.tags.iter().map(|&name| {
            Tag::new(name, name).on_remove({
                let this = cx.entity();
                move |_, cx| {
                    this.update(cx, |this, cx| {
                        this.tags.retain(|one| *one != name);
                        cx.notify();
                    })
                }
            })
        });
        div().w(px(360.)).child(TagList::new().child(Tag::new("steel", "Steel").icon(Icon::Box)).children(tags))
    }
}
// end
// part: stat
fn numbers() -> AnyElement {
    div()
        .flex()
        .gap(px(16.))
        .w(px(480.))
        .child(div().flex_1().child(Stat::new("Orders this week", "128").change(12.).note("more than last week").icon(Icon::Truck)))
        .child(div().flex_1().child(Stat::new("Late", "7.5").unit("tons").change(-3.).good(false).note("since Monday")))
        .into_any_element()
}
// end
// part: description-list
fn facts() -> AnyElement {
    div()
        .w(px(420.))
        .flex()
        .flex_col()
        .gap(px(20.))
        .child(
            DescriptionList::new()
                .item("Customer", "Acme Refinery")
                .item("Due", "28 December")
                .item("Remark", "")
                .element("State", Badge::new("On the road").dot().variant(BadgeVariant::Info)),
        )
        .child(DescriptionList::new().columns(3).item("Pipes", "36").item("Weight", "12.4 t").item("Bundles", "3"))
        .into_any_element()
}
// end
// part: collapsible
struct More {
    open: bool,
}
impl Render for More {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(320.)).child(
            Collapsible::new("more", "What is in the load")
                .open(self.open)
                .child("36 pipes of 6 inch in 3 bundles, with caps on both ends.")
                .on_change(cx.listener(|this, open, _, cx| {
                    this.open = *open;
                    cx.notify();
                })),
        )
    }
}
// end
// part: toggle
struct Marks {
    bold: bool,
    pin: bool,
}
impl Render for Marks {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .gap(px(8.))
            .child(Toggle::new("bold", "Bold").on(self.bold).on_change(cx.listener(|this, on, _, cx| {
                this.bold = *on;
                cx.notify();
            })))
            .child(Toggle::new("pin", "Keep on top").icon(Icon::ArrowUp).on(self.pin).on_change(cx.listener(|this, on, _, cx| {
                this.pin = *on;
                cx.notify();
            })))
            .child(Toggle::new("copy", "Copy").icon_only(Icon::Copy))
            .child(Toggle::new("off", "Not now").disabled(true))
    }
}
// end
// part: toggle-group
struct Shown {
    columns: Vec<SharedString>,
}
impl Render for Shown {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(
            ToggleGroup::new("columns", "Columns that are shown")
                .many()
                .chosen(self.columns.clone())
                .option("due", Toggle::new("due", "Due"))
                .option("weight", Toggle::new("weight", "Weight"))
                .option("who", Toggle::new("who", "Customer"))
                .on_change(cx.listener(|this, columns: &Vec<SharedString>, _, cx| {
                    this.columns = columns.clone();
                    cx.notify();
                })),
        )
    }
}
// end
// part: button-group
fn together() -> AnyElement {
    let one = |id: &'static str, name: &'static str| Button::new(id, name).variant(ButtonVariant::Outline);
    div()
        .flex()
        .gap(px(16.))
        .child(
            ButtonGroup::new("period", "Period")
                .button(one("day", "Day"))
                .button(one("week", "Week"))
                .button(one("month", "Month")),
        )
        .child(
            ButtonGroup::new("more", "Save")
                .button(Button::new("save", "Save").variant(ButtonVariant::Secondary))
                .icon_button(IconButton::new("how", Icon::ChevronDown, "Other ways to save").variant(ButtonVariant::Secondary)),
        )
        .into_any_element()
}
// end
// part: segmented-control
struct Ways {
    way: SharedString,
}
impl Render for Ways {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        SegmentedControl::new("way", "How it is sent", self.way.clone())
            .segment(Segment::new("road", "Road").icon(Icon::Truck))
            .segment(Segment::new("sea", "Sea"))
            .segment(Segment::new("air", "Air").disabled(true))
            .on_change(cx.listener(|this, way: &SharedString, _, cx| {
                this.way = way.clone();
                cx.notify();
            }))
    }
}
// end
// part: input-group
struct Amounts {
    site: Entity<InputState>,
    weight: Entity<InputState>,
}
impl Amounts {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            site: cx.new(|cx| InputState::new(window, cx).default_value("acme.example")),
            weight: cx.new(|cx| InputState::new(window, cx).default_value("12.4")),
        }
    }
}
impl Render for Amounts {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(px(12.))
            .w(px(320.))
            .child(
                InputGroup::new(&self.site)
                    .label("Address")
                    .start("https://")
                    .end(IconButton::new("copy", Icon::Copy, "Copy").size(ButtonSize::Small)),
            )
            .child(InputGroup::new(&self.weight).label("Weight").start(Icon::Box).end(div().pr(px(8.)).child("tons")))
    }
}
// end
// part: number-field
struct Pieces {
    count: Entity<InputState>,
}
impl Pieces {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self { count: cx.new(|cx| InputState::new(window, cx).default_value("36")) }
    }
}
impl Render for Pieces {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().w(px(220.)).child(NumberField::new(&self.count, "Pipes").unit("pipes").min(0.).max(500.))
    }
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::new("accordion", (476., 300.), |_, _| Questions { open: vec!["when".into()] }),
        Demo::still("avatar", (340., 190.), faces),
        Demo::still("breadcrumb", (360., 80.), trail),
        Demo::still("empty", (476., 380.), nothing),
        Demo::new("field", (396., 290.), Questionnaire::new),
        Demo::still("skeleton", (376., 110.), waiting),
        Demo::still("separator", (376., 200.), lines),
        Demo::still("kbd", (380., 80.), keys),
        Demo::still("link", (420., 80.), links),
        Demo::new("tag", (416., 100.), |_, _| Chosen { tags: vec!["Urgent", "Export", "Sent by sea"] }),
        Demo::still("stat", (536., 200.), numbers),
        Demo::still("description-list", (476., 300.), facts),
        Demo::new("collapsible", (376., 150.), |_, _| More { open: true }),
        Demo::new("toggle", (420., 90.), |_, _| Marks { bold: true, pin: false }),
        Demo::new("toggle-group", (360., 100.), |_, _| Shown { columns: vec!["due".into(), "who".into()] }),
        Demo::still("button-group", (440., 95.), together),
        Demo::new("segmented-control", (340., 95.), |_, _| Ways { way: "road".into() }),
        Demo::new("input-group", (376., 145.), Amounts::new),
        Demo::new("number-field", (276., 95.), Pieces::new),
    ]
}
