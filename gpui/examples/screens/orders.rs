//! Every order in a table with search and filters. An order opens beside it on a wide window and in a drawer on a small
//! one. All of it is invented. Needs `app_shell.rs`.
use super::app_shell::{AppShell, Shell, col, row, shell, state_badge, title};
use gpui::prelude::*;
use gpui::{AnyElement, Context, Entity, FontWeight, SharedString, Window, div, px};
use paradise_gpui::*;
use std::collections::BTreeSet;
use std::rc::Rc;
use std::time::Duration;

const STATES: [&str; 5] = ["New", "Packing", "On the road", "Delivered", "Late"];
const CUSTOMERS: [&str; 7] = [
    "Acme Refinery",
    "Northwind Shipyard",
    "Contoso Water",
    "Fabrikam Power",
    "Tailspin Foods",
    "Litware Chemical",
    "Proseware Mills",
];
const GOODS: [&str; 8] = [
    "Seamless pipe 6 in, SCH 40",
    "Weld neck flange 4 in, 150#",
    "Butterfly valve 8 in",
    "Elbow 90, long radius",
    "Stainless pipe 2 in, 304L",
    "Spiral gasket 6 in",
    "Stud bolt M20",
    "Equal tee 3 in",
];
const PEOPLE: [&str; 4] = ["Mira Gasket", "Rudi Elbow", "Tom Valve", "Ada Flange"];
const ANY: &str = "any";

#[derive(Clone)]
struct Order {
    id: SharedString,
    customer: &'static str,
    goods: &'static str,
    day: Date,
    tons: f64,
    value: u32,
    state: &'static str,
    by: &'static str,
}
/// Invented orders of invented customers. The same number always gives the same order.
fn orders() -> Vec<Order> {
    (0..87_usize)
        .map(|i| {
            let n = (i * 7919 + 104_729) % 9973;
            let state = if i < 4 {
                "New"
            } else if i < 14 {
                ["Packing", "On the road", "Late", "New", "Packing"][n % 5]
            } else {
                ["Delivered", "Delivered", "On the road", "Delivered", "Late"][n % 5]
            };
            Order {
                id: format!("SO-{}", 1060 - i).into(),
                customer: CUSTOMERS[n % 7],
                goods: GOODS[(n / 7) % 8],
                day: Date::new(2026, 12, 30).add_days(-((i as f64 * 0.9).floor() as i64)),
                tons: ((n % 190) + 4) as f64 / 10.,
                value: (n % 870) as u32 * 100 + 4200,
                state,
                by: PEOPLE[(n + i) % 4],
            }
        })
        .collect()
}
fn day(d: Date) -> String {
    format!("{} {}", d.day, &d.month_name()[..3])
}
fn money(n: u32) -> String {
    match n >= 1000 {
        true => format!("${},{:03}", n / 1000, n % 1000),
        false => format!("${n}"),
    }
}

pub struct Orders {
    shell: Entity<Shell>,
    all: Vec<Order>,
    text: Entity<InputState>,
    state: SharedString,
    by: SharedString,
    chosen: BTreeSet<SharedString>,
    open: Option<SharedString>,
    part: SharedString,
    loading: bool,
    booking: u8,
    asking: Entity<DialogState>,
    drawer: Entity<DialogState>,
}
impl Orders {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let text = cx.new(|cx| InputState::new(window, cx).placeholder("Number, customer or goods"));
        cx.observe(&text, |_, _, cx| cx.notify()).detach();
        let drawer = cx.new(DialogState::new);
        cx.observe(&drawer, |this: &mut Self, drawer, cx| {
            // Only a drawer that somebody closed: beside the table there is none.
            if !drawer.read(cx).is_open() {
                this.open = None;
            }
            cx.notify();
        })
        .detach();
        cx.spawn(async move |this, cx| {
            cx.background_executor().timer(Duration::from_millis(500)).await;
            this.update(cx, |this, cx| {
                this.loading = false;
                cx.notify();
            })
            .ok();
        })
        .detach();
        // There is room beside the table on a wide window, so an order is open from the start.
        let open = (window.viewport_size().width >= px(1200.)).then(|| "SO-1053".into());
        Self {
            shell: shell(window, cx),
            all: orders(),
            text,
            state: ANY.into(),
            by: ANY.into(),
            chosen: BTreeSet::new(),
            open,
            part: "facts".into(),
            loading: true,
            booking: 0,
            asking: cx.new(DialogState::new),
            drawer,
        }
    }
    fn rows(&self, cx: &Context<Self>) -> Vec<Order> {
        let find = self.text.read(cx).value().trim().to_lowercase();
        self.all
            .iter()
            .filter(|o| self.state == ANY || self.state == o.state)
            .filter(|o| self.by == ANY || self.by == o.by)
            .filter(|o| {
                find.is_empty() || format!("{} {} {}", o.id, o.customer, o.goods).to_lowercase().contains(&find)
            })
            .cloned()
            .collect()
    }
    fn open_order(&mut self, id: SharedString, window: &mut Window, cx: &mut Context<Self>) {
        self.open = Some(id);
        self.part = "facts".into();
        self.booking = 0;
        if window.viewport_size().width < px(1200.) {
            self.drawer.update(cx, |d, cx| d.open(window, cx));
        }
        cx.notify();
    }
    fn delete(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let Some(id) = self.open.take() else { return };
        self.all.retain(|o| o.id != id);
        self.chosen.remove(&id);
        self.drawer.update(cx, |d, cx| d.close(window, cx));
        toast(Toast::new(format!("{id} is deleted")).tone(Tone::Info), window, cx);
        cx.notify();
    }
    fn book(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let Some(id) = self.open.clone() else { return };
        if self.booking == 1 {
            return;
        }
        self.booking = 1;
        cx.notify();
        cx.spawn_in(window, async move |this, cx| {
            cx.background_executor().timer(Duration::from_millis(700)).await;
            this.update_in(cx, |this, window, cx| {
                this.booking = 2;
                cx.notify();
                toast(
                    Toast::new(format!("Truck booked for {id}")).tone(Tone::Success).action("Undo", |_, _| {}),
                    window,
                    cx,
                );
            })
            .ok();
        })
        .detach();
    }
    /// The order that is open: beside the table, or in the drawer.
    fn panel(&self, order: &Order, close: bool, cx: &mut Context<Self>) -> AnyElement {
        let t = Theme::of(cx);
        let truck = match self.booking {
            2 => Icon::Check,
            _ => Icon::Truck,
        };
        let head = div()
            .flex()
            .items_start()
            .gap(px(12.))
            .child(
                col(0.)
                    .flex_1()
                    .child(title(order.id.clone(), 20., cx))
                    .child(div().text_color(t.colours.muted_foreground).child(order.customer)),
            )
            .child(div().mt(px(4.)).child(state_badge(order.state)))
            .when(close, |d| {
                d.child(IconButton::new("close-order", Icon::X, "Close the order").size(ButtonSize::Small).on_click(
                    cx.listener(|this, _, _, cx| {
                        this.open = None;
                        cx.notify();
                    }),
                ))
            });
        let me = cx.entity();
        let ask = self.asking.clone();
        let actions = row(8.)
            .child(
                div().flex_1().flex().child(
                    Button::new("truck", "Book a truck")
                        .icon(truck)
                        .loading(self.booking == 1)
                        .full()
                        .on_click(cx.listener(|this, _, window, cx| this.book(window, cx))),
                ),
            )
            .child(
                ButtonGroup::new("more-of-order", "More with this order").icon_button(
                    IconButton::new("print", Icon::svg(glyphs::PRINTER.outline), "Print the delivery note")
                        .variant(ButtonVariant::Outline),
                ),
            )
            .child(
                Menu::new(
                    "order-menu",
                    IconButton::new("order-more", Icon::Dots, "More actions").variant(ButtonVariant::Outline),
                )
                .place(Place::BelowEnd)
                .item(MenuItem::new("Order the same again").icon(Icon::Copy))
                .line()
                .item(
                    MenuItem::new("Delete order")
                        .icon(Icon::Trash)
                        .danger()
                        .on_click(move |window, cx| ask.update(cx, |d, cx| d.open(window, cx))),
                ),
            );
        let tabs = Tabs::new("parts", self.part.clone())
            .tab(Tab::new("facts", "Facts"))
            .tab(Tab::new("way", "On its way"))
            .tab(Tab::new("talk", "Remarks"))
            .on_change(move |to, _, cx| {
                me.update(cx, |this, cx| {
                    this.part = to.clone();
                    cx.notify();
                })
            });
        let part =
            match self.part.as_ref() {
                "facts" => col(16.)
                    .child(
                        DescriptionList::new()
                            .item("Goods", order.goods)
                            .item("Ordered", day(order.day))
                            .item("Weight", format!("{:.1} t", order.tons))
                            .item("Value", money(order.value))
                            .element(
                                "Handled by",
                                row(8.).child(Avatar::new(order.by).size(AvatarSize::Small)).child(order.by),
                            ),
                    )
                    .child(Separator::new().label("Papers"))
                    .child(
                        col(8.)
                            .child(
                                FileItem::new("packing", format!("{}-packing-list.pdf", order.id))
                                    .size(184_000)
                                    .on_open(|_, _| {}),
                            )
                            .child(
                                FileItem::new("mill", "mill-certificate.pdf")
                                    .size(2_410_000)
                                    .note("Heat 77A120")
                                    .on_open(|_, _| {}),
                            ),
                    ),
                "way" => {
                    let tone = |done: bool| if done { TimelineTone::Success } else { TimelineTone::Usual };
                    let late = order.state == "Late";
                    col(0.).child(
                        Timeline::new()
                            .item(
                                TimelineItem::new("Order confirmed")
                                    .tone(TimelineTone::Success)
                                    .time(format!("{}, 09:20", day(order.day))),
                            )
                            .item(TimelineItem::new("Packed").tone(tone(order.state != "New")).time("Warehouse 2"))
                            .item(
                                TimelineItem::new(if late { "Truck has not left" } else { "On the road" })
                                    .tone(if late { TimelineTone::Destructive } else { TimelineTone::Usual }),
                            )
                            .item(TimelineItem::new("Signed for").tone(tone(order.state == "Delivered"))),
                    )
                }
                _ => col(0.).child(
                    Comment::new("Rudi Elbow", "2 hours ago")
                        .role("Warehouse")
                        .child("The end caps are on. Two pipes have a scratch, photos are with the papers."),
                ),
            };
        let delete = cx.entity();
        col(16.)
            .p(px(20.))
            .child(head)
            .child(actions)
            .child(tabs)
            .child(part)
            .child(
                AlertDialog::new(&self.asking, format!("Delete {}?", order.id), "Delete order")
                    .danger()
                    .icon(Icon::Trash)
                    .text("Its papers and remarks go with it. This cannot be undone.")
                    .on_action(move |window, cx| delete.update(cx, |this, cx| this.delete(window, cx))),
            )
            .into_any_element()
    }
    fn table(&self, rows: Rc<Vec<Order>>, narrow: bool, beside: bool, cx: &mut Context<Self>) -> AnyElement {
        let chosen: BTreeSet<usize> =
            rows.iter().enumerate().filter(|(_, o)| self.chosen.contains(&o.id)).map(|(i, _)| i).collect();
        let me = cx.entity();
        let press = cx.entity();
        let (choose_rows, row_rows, name_rows) = (rows.clone(), rows.clone(), rows.clone());
        let column = |head: &'static str, cell: fn(&Order) -> AnyElement, key: fn(&Order) -> SortKey| {
            let (a, b) = (rows.clone(), rows.clone());
            DataColumn::new(head, move |r, _, _| div().w_full().min_w_0().truncate().child(cell(&a[r])))
                .sort(move |r| key(&b[r]))
        };
        let mut table = DataTable::new("orders", "Orders", rows.len())
            .noun("orders")
            .size(25)
            .loading(self.loading)
            .column(
                column(
                    "Order",
                    |o| div().font_weight(FontWeight::SEMIBOLD).child(o.id.clone()).into_any_element(),
                    |o| SortKey::Words(o.id.clone()),
                )
                .width(px(96.)),
            )
            .column(
                column("Customer", |o| o.customer.into_any_element(), |o| SortKey::Words(o.customer.into())).share(1.2),
            );
        if !narrow {
            table = table
                .column(column("Goods", |o| o.goods.into_any_element(), |o| SortKey::Words(o.goods.into())).share(1.5));
        }
        if !narrow && !beside {
            table = table.column(
                column("Ordered", |o| day(o.day).into_any_element(), |o| SortKey::Number(o.day.number() as f64))
                    .width(px(100.)),
            );
        }
        if !narrow {
            table = table.column(
                column("Tons", |o| format!("{:.1}", o.tons).into_any_element(), |o| SortKey::Number(o.tons))
                    .width(px(80.))
                    .end(),
            );
        }
        let table = table
            .column(
                column("Value", |o| money(o.value).into_any_element(), |o| SortKey::Number(o.value.into()))
                    .width(px(100.))
                    .end(),
            )
            .column(
                column(
                    "State",
                    |o| state_badge(o.state).into_any_element(),
                    |o| SortKey::Number(STATES.iter().position(|s| *s == o.state).unwrap_or(0) as f64),
                )
                .width(px(132.)),
            )
            .choose(chosen, move |now, _, cx| {
                // Only what is in the rows that are shown changes; what a filter hides stays chosen.
                me.update(cx, |this, cx| {
                    for (i, order) in choose_rows.iter().enumerate() {
                        match now.contains(&i) {
                            true => this.chosen.insert(order.id.clone()),
                            false => this.chosen.remove(&order.id),
                        };
                    }
                    cx.notify();
                })
            })
            .row_name(move |r| name_rows[r].id.clone())
            .on_row(move |r, window, cx| {
                let id = row_rows[r].id.clone();
                press.update(cx, |this, cx| this.open_order(id, window, cx))
            })
            .empty(
                Empty::new("No order fits")
                    .text("Try another word, or fewer filters.")
                    .picture(Drawing::new(DrawingName::Rack))
                    .child(Button::new("clear", "Clear the filters").variant(ButtonVariant::Outline).on_click(
                        cx.listener(|this, _, window, cx| {
                            this.text.update(cx, |t, cx| t.set_value("", window, cx));
                            (this.state, this.by) = (ANY.into(), ANY.into());
                            cx.notify();
                        }),
                    )),
            );
        let number = self.open.clone();
        div()
            .flex()
            .flex_col()
            .size_full()
            .min_h_0()
            .bg(Theme::of(cx).colours.card)
            .child(
                ContextMenu::new("orders-menu")
                    .item(MenuItem::new("Open").icon(Icon::Eye))
                    .item(MenuItem::new("Copy the number").icon(Icon::Copy).keys("Ctrl C").on_click(move |_, cx| {
                        if let Some(id) = &number {
                            cx.write_to_clipboard(gpui::ClipboardItem::new_string(id.to_string()));
                        }
                    }))
                    .line()
                    .item(MenuItem::new("Export this list").icon(Icon::Download))
                    .child(div().id("orders-scroll").size_full().overflow_y_scroll().child(table)),
            )
            .into_any_element()
    }
}
impl Render for Orders {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let width = window.viewport_size().width;
        let (wide, narrow) = (width >= px(1200.), width < px(860.));
        let rows = Rc::new(self.rows(cx));
        let order = self.open.as_ref().and_then(|id| self.all.iter().find(|o| &o.id == id)).cloned();

        let mut search = InputGroup::new(&self.text).label("Search orders").start(Icon::Search);
        if !self.text.read(cx).value().is_empty() {
            search = search.end(
                IconButton::new("clear-search", Icon::X, "Clear the search").size(ButtonSize::Small).on_click(
                    cx.listener(|this, _, window, cx| this.text.update(cx, |t, cx| t.set_value("", window, cx))),
                ),
            );
        }
        let mut states = Select::new("state", "State").chosen(self.state.clone()).icon(Icon::Filter);
        states = states.choice(Choice::new(ANY, "Any state"));
        for s in STATES {
            states = states.choice(Choice::new(s, s));
        }
        let mut people = Select::new("by", "Handled by").chosen(self.by.clone()).choice(Choice::new(ANY, "Anyone"));
        for p in PEOPLE {
            people = people.choice(Choice::new(p, p));
        }
        let mut tags = TagList::new();
        let me = cx.entity();
        for (id, value) in [("state-tag", self.state.clone()), ("by-tag", self.by.clone())] {
            if value != ANY {
                let me = me.clone();
                tags = tags.child(Tag::new(id, value).on_remove(move |_, cx| {
                    me.update(cx, |this, cx| {
                        match id {
                            "state-tag" => this.state = ANY.into(),
                            _ => this.by = ANY.into(),
                        }
                        cx.notify();
                    })
                }));
            }
        }
        let chosen = self.chosen.len();
        let top = col(12.)
            .flex_none()
            .px(px(24.))
            .py(px(16.))
            .border_b_1()
            .border_color(c.border)
            .child(
                PageHeader::new("Orders")
                    .child(Button::new("export", "Export").variant(ButtonVariant::Outline).icon(Icon::Download))
                    .child(Button::new("new-order", "New order").icon(Icon::Plus)),
            )
            .child(
                div()
                    .flex()
                    .flex_wrap()
                    .items_center()
                    .gap(px(8.))
                    .child(div().w(px(288.)).child(search))
                    .child(div().w(px(176.)).child(states.on_change(cx.listener(|this, v: &SharedString, _, cx| {
                        this.state = v.clone();
                        cx.notify();
                    }))))
                    .child(div().w(px(176.)).child(people.on_change(cx.listener(|this, v: &SharedString, _, cx| {
                        this.by = v.clone();
                        cx.notify();
                    }))))
                    .child(tags)
                    .child(div().flex_1())
                    .when(chosen > 0, |d| {
                        d.child(
                            row(8.).h(t.metrics.h_md).child(format!("{chosen} chosen")).child(
                                Button::new("trucks", "Book trucks")
                                    .size(ButtonSize::Small)
                                    .variant(ButtonVariant::Secondary)
                                    .icon(Icon::Truck)
                                    .on_click(cx.listener(move |this, _, window, cx| {
                                        toast(
                                            Toast::new(format!("{chosen} trucks booked")).tone(Tone::Success),
                                            window,
                                            cx,
                                        );
                                        this.chosen.clear();
                                        cx.notify();
                                    })),
                            ),
                        )
                    }),
            );

        let table = self.table(rows, narrow, wide && order.is_some(), cx);
        let body = match (&order, wide) {
            (Some(order), true) => {
                let panel = self.panel(order, true, cx);
                Resizable::new("beside")
                    .panel(ResizablePanel::new().size(69.).min(45.).child(table))
                    .panel(
                        ResizablePanel::new()
                            .min(24.)
                            .child(div().id("panel").size_full().overflow_y_scroll().bg(c.background).child(panel)),
                    )
                    .into_any_element()
            }
            _ => table,
        };
        let drawer = order.as_ref().filter(|_| !wide).map(|order| {
            let panel = self.panel(order, false, cx);
            Drawer::new(&self.drawer, order.id.clone()).from(DrawerSide::Bottom).child(panel)
        });
        AppShell::new(&self.shell, "orders")
            .fill()
            .crumb("Home", Some("dashboard"))
            .crumb("Orders", None)
            .child(top)
            .child(div().flex_1().min_h_0().child(body))
            .children(drawer)
    }
}
