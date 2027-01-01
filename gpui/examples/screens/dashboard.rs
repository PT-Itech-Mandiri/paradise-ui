//! The first page: the numbers of the month, charts, the room in the warehouse, what is due and the work of the week.
//! All of it is invented. Needs `app_shell.rs`.
use super::app_shell::{AppShell, Shell, columns, go, row, share, shell, state_badge, table_high, title};
use gpui::prelude::*;
use gpui::{Context, Entity, SharedString, Window, div, px};
use paradise_gpui::*;
use std::time::Duration;

const MONTHS: [&str; 6] = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PIPE: [f64; 6] = [412., 446., 398., 473., 521., 548.];
const FITTINGS: [f64; 6] = [238., 251., 262., 274., 268., 301.];
const VALVES: [f64; 6] = [121., 134., 129., 152., 149., 171.];
const GROUPS: [(&str, f64); 4] = [("Pipe", 548.), ("Fittings", 301.), ("Valves", 171.), ("Gaskets and bolts", 64.)];
const WEEKS: [&str; 7] = ["W45", "W46", "W47", "W48", "W49", "W50", "W51"];
const DAYS: [&str; 6] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/// Number, customer, goods, tons, due and state.
const DUE: [(&str, &str, &str, f32, &str, &str); 5] = [
    ("SO-1042", "Acme Refinery", "Seamless pipe 6 in, SCH 40", 12.4, "28 Dec", "Late"),
    ("SO-1047", "Northwind Shipyard", "Weld neck flange, 150#", 3.1, "30 Dec", "Packing"),
    ("SO-1051", "Contoso Water", "Butterfly valve 8 in", 1.8, "30 Dec", "On the road"),
    ("SO-1053", "Fabrikam Power", "Elbow 90, long radius", 4.6, "2 Jan", "Packing"),
    ("SO-1038", "Tailspin Foods", "Stainless pipe 2 in, 304L", 0.9, "27 Dec", "Delivered"),
];
const RACKS: [(&str, f32, MeterTone); 4] = [
    ("Rack A, pipe to 4 in", 64., MeterTone::Success),
    ("Rack B, pipe over 4 in", 91., MeterTone::Destructive),
    ("Rack C, fittings", 78., MeterTone::Warning),
    ("Yard, plate and beam", 43., MeterTone::Success),
];
/// Card of the board and its customer.
const JOBS: [(&str, &str); 4] = [
    ("SO-1053", "Acme Refinery"),
    ("SO-1054", "Contoso Water"),
    ("SO-1048", "Fabrikam Power"),
    ("SO-1051", "Tailspin Foods"),
];
fn tons(n: f64) -> SharedString {
    let n = n.round() as i64;
    match n >= 1000 {
        true => format!("{},{:03} t", n / 1000, n % 1000),
        false => format!("{n} t"),
    }
    .into()
}
pub struct Dashboard {
    shell: Entity<Shell>,
    by_group: bool,
    range: Option<(Date, Option<Date>)>,
    warned: bool,
    counting: bool,
    tiles: Vec<SharedString>,
    board: Vec<Vec<SharedString>>,
    counts: Vec<EditRow>,
    due: Entity<ListState>,
}
impl Dashboard {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            shell: shell(window, cx),
            by_group: false,
            range: Some((Date::new(2026, 7, 1), Some(Date::new(2026, 12, 31)))),
            warned: true,
            counting: false,
            tiles: vec!["goods".into(), "counts".into()],
            board: vec![vec!["SO-1053".into(), "SO-1054".into()], vec!["SO-1048".into()], vec!["SO-1051".into()]],
            counts: vec![
                EditRow::new("p6", ["Pipe 6 in", "42"]),
                EditRow::new("f4", ["Flange 4 in", "260"]),
                EditRow::new("v8", ["Valve 8 in", "14"]),
            ],
            due: cx.new(|cx| ListState::new(DUE.len(), cx)),
        }
    }
    fn count(&mut self, cx: &mut Context<Self>) {
        self.counting = true;
        cx.notify();
        cx.spawn(async move |this, cx| {
            cx.background_executor().timer(Duration::from_millis(1200)).await;
            this.update(cx, |this, cx| {
                this.counting = false;
                cx.notify();
            })
            .ok();
        })
        .detach();
    }
}
impl Render for Dashboard {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, gap) = (&t.colours, t.metrics.gap_box);
        let width = window.viewport_size().width;
        let (wide, four) = (width >= px(1200.), width >= px(1100.));

        let head = PageHeader::new("Good morning, Mira")
            .note("Five orders are due before the holidays.")
            .child(
                div().w(px(264.)).child(
                    DatePicker::new("range", "Dates of the numbers")
                        .range(self.range)
                        .today(Date::new(2026, 12, 30))
                        .on_change(cx.listener(|this, range: &Option<(Date, Option<Date>)>, _, cx| {
                            this.range = *range;
                            cx.notify();
                        })),
                ),
            )
            .child(Button::new("report", "Report").variant(ButtonVariant::Outline).icon(Icon::Download).on_click(
                |_, window, cx| {
                    toast(Toast::new("The report is ready").text("December, 4 pages").tone(Tone::Success), window, cx);
                },
            ))
            .child(Button::new("quote", "New quotation").icon(Icon::Plus).on_click(|_, w, cx| go("quotation", w, cx)));

        let warning = self.warned.then(|| {
            Alert::new("rack", "Rack B is nearly full")
                .tone(Tone::Warning)
                .text("41 tons of 6 inch pipe arrive on Friday.")
                .action(Link::new("room", "Find room for them").on_click(|w, cx| go("product", w, cx)))
                .on_close({
                    let me = cx.entity();
                    move |_, cx| {
                        me.update(cx, |this, cx| {
                            this.warned = false;
                            cx.notify();
                        })
                    }
                })
        });

        let stat =
            |label: &'static str, value: &'static str, line: &'static str, values: [f64; 7], n: usize, colour| {
                div().flex_1().min_w_0().child(
                    Stat::new(label, value)
                        .map(|s| match label {
                            "Sold in December" => s.unit("t").change(8.).note("on November"),
                            "Open quotations" => s.change(-6.).good(false).note("on last week"),
                            "Delivered on time" => s.unit("%").change(3.).note("on November"),
                            _ => s.change(-4.).note("on November"),
                        })
                        .child(
                            div()
                                .mt(px(8.))
                                .child(Sparkline::new(line, values[..n].to_vec()).colour(colour).height(px(32.))),
                        ),
                )
            };
        let sold = stat(
            "Sold in December",
            "1,084",
            "Rising since September",
            [771., 831., 789., 899., 938., 1084., 0.],
            6,
            c.chart_1,
        );
        let open = stat("Open quotations", "49", "52, now 49", [34., 41., 38., 47., 44., 52., 49.], 7, c.chart_2);
        let on_time =
            stat("Delivered on time", "94", "Rising to 94 percent", [88., 90., 87., 91., 91., 94., 0.], 6, c.chart_3);
        let days = stat("Days to pay", "37", "Falling to 37 days", [44., 43., 45., 41., 41., 37., 0.], 6, c.chart_4);
        let stats = match four {
            true => row(0.).items_stretch().gap(gap).child(sold).child(open).child(on_time).child(days),
            false => div()
                .flex()
                .flex_col()
                .gap(gap)
                .child(row(0.).items_stretch().gap(gap).child(sold).child(open))
                .child(row(0.).items_stretch().gap(gap).child(on_time).child(days)),
        };

        let chart = if self.by_group {
            let mut donut =
                DonutChart::new("groups", "Tons sold in December by group").total_label("in December").format(tons);
            for (label, value) in GROUPS {
                donut = donut.part(label, value);
            }
            div().pt(px(24.)).child(donut)
        } else {
            div().child(
                Chart::bars("months", "Tons sold in each month by group")
                    .places(MONTHS)
                    .series(Series::new("Pipe", PIPE))
                    .series(Series::new("Fittings", FITTINGS))
                    .series(Series::new("Valves", VALVES))
                    .stacked()
                    .format(tons)
                    .height(px(260.)),
            )
        };
        let sales = Card::new()
            .title("Tons sold")
            .action(
                SegmentedControl::new("view", "Show tons sold by", if self.by_group { "groups" } else { "months" })
                    .small()
                    .segment(Segment::new("months", "Months"))
                    .segment(Segment::new("groups", "Groups"))
                    .on_change(cx.listener(|this, view: &SharedString, _, cx| {
                        this.by_group = view == "groups";
                        cx.notify();
                    })),
            )
            .when(wide, Card::fill)
            .child(div().min_h(px(304.)).child(chart));
        let racks = Card::new()
            .title("Room in the warehouse")
            .action(
                Button::new("count", "Count again")
                    .variant(ButtonVariant::Ghost)
                    .size(ButtonSize::Small)
                    .loading(self.counting)
                    .on_click(cx.listener(|this, _, _, cx| this.count(cx))),
            )
            .when(wide, Card::fill)
            .child(div().flex().flex_col().gap(px(16.)).children(RACKS.map(
                |(label, value, tone)| match self.counting {
                    true => Skeleton::new().height(px(36.)).into_any_element(),
                    false => Meter::new(label, label, value).tone(tone).into_any_element(),
                },
            )))
            .child(
                div()
                    .mt(px(16.))
                    .pt(px(16.))
                    .border_t_1()
                    .border_color(c.border)
                    .child(Progress::new("year", "Year count, 312 of 480 shelves").value(0.65)),
            );

        let due = Table::new(&self.due, "Orders that are due soon", move |line, column, _, _| {
            let (id, customer, goods, weight, day, state) = DUE[line];
            // A narrow card leaves the goods out.
            let column = if !wide && column >= 2 { column + 1 } else { column };
            match column {
                0 => div().font_weight(gpui::FontWeight::SEMIBOLD).child(id).into_any_element(),
                1 => div().w_full().truncate().child(customer).into_any_element(),
                2 => div().w_full().truncate().child(goods).into_any_element(),
                3 => format!("{weight:.1}").into_any_element(),
                4 => day.into_any_element(),
                _ => state_badge(state).into_any_element(),
            }
        })
        .column(Column::new("Order").width(px(88.)))
        .column(Column::new("Customer").share(1.1))
        .when(wide, |table| table.column(Column::new("Goods").share(1.4)))
        .column(Column::new("Tons").width(px(60.)).end())
        .column(Column::new("Due").width(px(68.)))
        .column(Column::new("State").width(px(124.)));
        let due = Card::new()
            .title("Due soon")
            .action(Link::new("all-orders", "All orders").on_click(|w, cx| go("orders", w, cx)))
            .flush()
            .when(wide, Card::fill)
            .child(table_high(due, DUE.len(), cx));
        let today = Card::new().title("Today").when(wide, Card::fill).child(
            Timeline::new()
                .item(
                    TimelineItem::new("SO-1051 left for Contoso Water")
                        .icon(Icon::Truck)
                        .tone(TimelineTone::Success)
                        .time("09:40")
                        .child("2 pallets, truck 7"),
                )
                .item(
                    TimelineItem::new("Quotation QT-338 accepted")
                        .icon(Icon::FileText)
                        .tone(TimelineTone::Primary)
                        .time("09:12"),
                )
                .item(
                    TimelineItem::new("8 gaskets missing in SO-1047")
                        .icon(Icon::Box)
                        .tone(TimelineTone::Warning)
                        .time("08:55"),
                )
                .item(TimelineItem::new("Tom Valve joined the team").icon(Icon::Users).time("08:30")),
        );

        let asked = Card::new().title("Quotations asked and won").when(wide, Card::fill).child(
            Chart::lines("weeks", "Quotations asked and won in each week")
                .places(WEEKS)
                .series(Series::new("Asked", [34., 41., 38., 47., 44., 52., 49.]))
                .series(Series::new("Won", [12., 15., 17., 16., 21., 23., 26.]))
                .height(px(200.)),
        );
        let yard = Card::new().title("In and out of the yard").when(wide, Card::fill).child(
            Chart::areas("yard", "Tons in and out of the yard in each day of this week")
                .places(DAYS)
                .series(Series::new("In", [42., 35., 58., 47., 39., 18.]).colour(c.chart_3))
                .series(Series::new("Out", [36., 48., 44., 61., 57., 22.]).colour(c.chart_2))
                .format(tons)
                .height(px(200.)),
        );

        let mut tiles =
            Bento::new("tiles", "Goods and counts").on_change(cx.listener(|this, order: &Vec<SharedString>, _, cx| {
                this.tiles = order.clone();
                cx.notify();
            }));
        for id in &self.tiles {
            tiles = tiles.item(match id.as_ref() {
                "goods" => {
                    let mut bars = RankBars::new("goods-bars", "Tons by goods in December").format(tons);
                    for (label, value) in GROUPS {
                        bars = bars.item(label, value);
                    }
                    BentoItem::new("goods", "Tons by goods")
                        .cols(2)
                        .child(title("Tons by goods", 16., cx).mb(px(12.)))
                        .child(bars)
                }
                _ => BentoItem::new("counts", "Counts to check")
                    .cols(2)
                    .child(title("Counts to check", 16., cx).mb(px(12.)))
                    .child(
                        EditableTable::new("counts", "Counts to check", self.counts.clone())
                            .column(EditColumn::new("Item"))
                            .column(EditColumn::new("Count").editable().number().end())
                            .on_change(cx.listener(|this, rows: &Vec<EditRow>, _, cx| {
                                this.counts = rows.clone();
                                cx.notify();
                            })),
                    ),
            });
        }

        let mut board = Kanban::new("board", "Orders of this week").on_change(cx.listener(
            |this, lanes: &Vec<Vec<SharedString>>, _, cx| {
                this.board = lanes.clone();
                cx.notify();
            },
        ));
        for ((id, words), cards) in
            [("pick", "To pick"), ("pack", "Packing"), ("road", "On the road")].into_iter().zip(&self.board)
        {
            let mut lane = KanbanColumn::new(id, words);
            if id == "pack" {
                lane = lane.limit(3);
            }
            for card in cards {
                let customer = JOBS.iter().find(|(job, _)| card == job).map_or("", |(_, customer)| customer);
                lane = lane.card(
                    KanbanCard::new(card.clone(), card.clone())
                        .child(div().font_weight(gpui::FontWeight::SEMIBOLD).child(card.clone()))
                        .child(div().text_size(t.metrics.fs_small).text_color(c.muted_foreground).child(customer)),
                );
            }
            board = board.column(lane);
        }

        AppShell::new(&self.shell, "dashboard")
            .crumb("Home", None)
            .child(head)
            .children(warning)
            .child(stats)
            .child(columns(wide, gap).child(share(wide, 1.7).child(sales)).child(share(wide, 1.).child(racks)))
            .child(columns(wide, gap).child(share(wide, 1.7).child(due)).child(share(wide, 1.).child(today)))
            .child(columns(wide, gap).child(share(wide, 1.).child(asked)).child(share(wide, 1.).child(yard)))
            .child(tiles)
            .child(Card::new().title("Work of this week").child(board))
    }
}
