//! One product: its drawing, what can be chosen, and its measures, facts, papers and remarks. All of it is invented, the
//! numbers are round ones for a picture, not for making a flange. Needs `app_shell.rs`.
use super::app_shell::{AppShell, Shell, col, columns, quiet, row, share, shell, table_high, title};
use gpui::prelude::*;
use gpui::{Context, Entity, FontWeight, Hsla, Image, ImageFormat, Rgba, SharedString, Window, div, img, px, relative};
use paradise_gpui::*;
use std::sync::Arc;

struct Size {
    nps: &'static str,
    od: u32,
    thick: u32,
    hub: u32,
    holes: u32,
    bolt: &'static str,
    kg: f32,
    stock: u32,
}
macro_rules! size {
    ($nps:literal, $od:literal, $thick:literal, $hub:literal, $holes:literal, $bolt:literal, $kg:literal, $stock:literal) => {
        Size { nps: $nps, od: $od, thick: $thick, hub: $hub, holes: $holes, bolt: $bolt, kg: $kg, stock: $stock }
    };
}
const SIZES: [Size; 6] = [
    size!("2 in", 152, 19, 78, 4, "M16", 2.7, 240),
    size!("3 in", 191, 24, 108, 4, "M16", 5.2, 186),
    size!("4 in", 229, 24, 135, 8, "M16", 7.5, 312),
    size!("6 in", 279, 25, 192, 8, "M20", 11.4, 94),
    size!("8 in", 343, 29, 246, 8, "M20", 19.1, 38),
    size!("10 in", 406, 30, 305, 12, "M24", 26.3, 0),
];

fn hex(colour: Hsla) -> String {
    let c = Rgba::from(colour);
    format!("#{:02x}{:02x}{:02x}", (c.r * 255.) as u8, (c.g * 255.) as u8, (c.b * 255.) as u8)
}
/// The flange from the front, or cut in half, drawn from its measures. The number beside it is written over it.
fn drawing(size: &Size, side: bool, line: Hsla, card: Hsla, muted: Hsla) -> Arc<Image> {
    let (line, card, muted) = (hex(line), hex(card), hex(muted));
    let big = 118.;
    let k = big / (size.od as f32 / 2.);
    let hub = (size.hub as f32 / 2.) * k;
    let bore = hub * 0.76;
    let face = hub + (big - hub) * 0.3;
    let circle = hub + (big - hub) * 0.62;
    let hole = ((big - face) * 0.2_f32).min(11.);
    let body = if side {
        let t = size.thick as f32 * k * 1.5;
        let half: String = [1., -1.]
            .map(|s| {
                format!(
                    r#"<g transform="scale(1 {s})"><path d="M-60 {bore}V{face}H-54V{big}H{}V{}L70 {hub}V{bore}Z" fill="url(#cut)"/><rect x="-54" y="{}" width="{t}" height="{}" fill="{card}"/></g>"#,
                    -54. + t,
                    hub * 1.22,
                    circle - hole,
                    hole * 2.,
                )
            })
            .concat();
        format!(
            r##"<g stroke="#4d5661" stroke-width="1.2" stroke-linejoin="round"><rect x="-60" y="{}" width="130" height="{}" fill="{muted}" stroke="none"/>{half}<path d="M-100 0H110" stroke="{line}" stroke-dasharray="12 4 2 4"/></g>"##,
            -bore,
            bore * 2.
        )
    } else {
        let rings: String = [0.93, 0.86]
            .map(|r| format!(r##"<circle r="{}" fill="none" stroke="#a5adb8"/>"##, hub + (face - hub) * r))
            .concat();
        let holes: String = (0..size.holes)
            .map(|i| {
                let a = (i as f32 + 0.5) / size.holes as f32 * std::f32::consts::TAU;
                format!(
                    r##"<circle cx="{}" cy="{}" r="{hole}" fill="{card}" stroke="#69727e"/>"##,
                    a.cos() * circle,
                    a.sin() * circle
                )
            })
            .collect();
        format!(
            r##"<circle r="{big}" fill="#a3acb7" stroke="#69727e"/><circle r="{face}" fill="#c6ccd4" stroke="#7b8490"/>{rings}<circle r="{hub}" fill="#b1b9c3" stroke="#69727e"/><circle r="{bore}" fill="{card}" stroke="#69727e"/><circle r="{circle}" fill="none" stroke="{line}" stroke-dasharray="9 4 2 4"/>{holes}"##
        )
    };
    let from = if side { -54 } else { 0 };
    let all = format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="-190 -150 380 300" width="760" height="600"><defs><pattern id="cut" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#c9ced6"/><path d="M0 0V6" stroke="#6f7884" stroke-width="1.6"/></pattern></defs>{body}<g fill="none" stroke="{line}" stroke-width="1"><path d="M{from} {}H160M{from} {big}H160M152 {}V{}" opacity="0.75"/><path d="M149 {}l3-8 3 8M149 {}l3 8 3-8"/></g></svg>"##,
        -big,
        -big + 3.,
        big - 3.,
        -big + 9.,
        big - 9.,
    );
    Arc::new(Image::from_bytes(ImageFormat::Svg, all.into_bytes()))
}

pub struct Product {
    shell: Entity<Shell>,
    size: usize,
    grade: SharedString,
    count: Entity<InputState>,
    side: bool,
    kept: bool,
    tab: SharedString,
    more: bool,
    asked: Vec<SharedString>,
    measures: Entity<ListState>,
    wide: bool,
}
impl Product {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let count = cx.new(|cx| InputState::new(window, cx).default_value("12"));
        cx.observe(&count, |_, _, cx| cx.notify()).detach();
        let measures = cx.new(|cx| {
            let mut list = ListState::new(SIZES.len(), cx);
            list.choose(Some(2), cx);
            list
        });
        Self {
            shell: shell(window, cx),
            size: 2,
            grade: "carbon".into(),
            count,
            side: false,
            kept: false,
            tab: "sizes".into(),
            more: false,
            asked: vec!["cut".into()],
            measures,
            wide: true,
        }
    }
    fn about(&self, cx: &mut Context<Self>) -> gpui::AnyElement {
        let t = Theme::of(cx);
        let size = &SIZES[self.size];
        match self.tab.as_ref() {
            "sizes" => {
                let table = Table::new(&self.measures, "Measures of each size", |line, column, _, _| {
                    let s = &SIZES[line];
                    match column {
                        0 => div().font_weight(FontWeight::SEMIBOLD).child(s.nps).into_any_element(),
                        1 => s.od.to_string().into_any_element(),
                        2 => s.thick.to_string().into_any_element(),
                        3 => s.hub.to_string().into_any_element(),
                        4 => s.holes.to_string().into_any_element(),
                        5 => s.bolt.into_any_element(),
                        6 => format!("{:.1} kg", s.kg).into_any_element(),
                        _ if s.stock == 0 => Badge::new("On order").variant(BadgeVariant::Warning).into_any_element(),
                        _ => s.stock.to_string().into_any_element(),
                    }
                })
                .column(Column::new("Size"))
                .column(Column::new("Outside").end())
                .column(Column::new("Thick").end())
                .column(Column::new("Hub").end())
                .column(Column::new("Holes").end())
                .column(Column::new("Bolt"))
                .column(Column::new("Weight").end())
                .column(Column::new("Stock").end().share(1.3));
                Card::new()
                    .title("Measures")
                    .text("Millimetres")
                    .flush()
                    .child(table_high(table, SIZES.len(), cx))
                    .into_any_element()
            }
            "facts" => {
                let facts = Card::new()
                    .child(
                        DescriptionList::new()
                            .item("Standard", "ASME B16.5")
                            .item("Class", "150#")
                            .item("Face", "Raised, 125 to 250 AARH")
                            .item("Bore", "To the schedule of the pipe")
                            .item("Outside", "Rust oil, or painted on request"),
                    )
                    .child(
                        div().mt(px(12.)).child(
                            Collapsible::new("heat", "How hot, how much pressure")
                                .open(self.more)
                                .on_change(cx.listener(|this, open: &bool, _, cx| {
                                    this.more = *open;
                                    cx.notify();
                                }))
                                .child(quiet("19.6 bar at 38 °C, 13.8 bar at 200 °C and 9.7 bar at 325 °C, for group 1.1 steel.", cx).pl(px(24.))),
                        ),
                    );
                let questions = Accordion::new("questions")
                    .open(self.asked.clone())
                    .item(
                        AccordionItem::new("cut", "Can you bore it to my pipe?")
                            .icon(Icon::svg(glyphs::WELDNECK.outline))
                            .child("Yes. Give the schedule in the quotation. It takes two more days."),
                    )
                    .item(
                        AccordionItem::new("bolts", "Which bolts do I need?")
                            .icon(Icon::svg(glyphs::BOLT.outline))
                            .child(format!(
                                "{} stud bolts {} with two nuts each, for this size.",
                                size.holes, size.bolt
                            )),
                    )
                    .item(
                        AccordionItem::new("papers", "Do I get a mill certificate?")
                            .icon(Icon::svg(glyphs::CERTIFICATE.outline))
                            .child("With every heat, as EN 10204 type 3.1."),
                    )
                    .on_change(cx.listener(|this, open: &Vec<SharedString>, _, cx| {
                        this.asked = open.clone();
                        cx.notify();
                    }));
                let wide = self.wide;
                columns(wide, t.metrics.gap_box)
                    .when(wide, |d| d.items_start())
                    .child(share(wide, 1.).child(facts))
                    .child(share(wide, 1.).child(questions))
                    .into_any_element()
            }
            "papers" => div()
                .grid()
                .grid_cols(2)
                .gap(px(8.))
                .children(
                    [
                        ("weld-neck-150.pdf", 1_240_000, "Data sheet"),
                        ("flange-sizes.xlsx", 48_000, "All sizes"),
                        ("certificate-77A120.pdf", 2_410_000, "Mill certificate"),
                        ("drawings.zip", 8_100_000, "STEP and DXF"),
                    ]
                    .map(|(name, bytes, note)| FileItem::new(name, name).size(bytes).note(note).on_open(|_, _| {})),
                )
                .into_any_element(),
            _ => Card::new()
                .child(
                    Comment::new("Ada Flange", "Monday, 14:10")
                        .role("Purchasing")
                        .child("The next 10 inch lot is on the ship. It lands on 11 January.")
                        .action(Button::new("reply", "Reply").variant(ButtonVariant::Ghost).size(ButtonSize::Small))
                        .reply(
                            Comment::new("Tom Valve", "Monday, 15:02")
                                .role("Sales")
                                .child("Noted. I tell Contoso Water that the 10 inch comes in January."),
                        ),
                )
                .into_any_element(),
        }
    }
}
impl Render for Product {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, gap) = (&t.colours, t.metrics.gap_box);
        let wide = window.viewport_size().width >= px(1200.);
        self.wide = wide;
        let size = &SIZES[self.size];
        let count = NumberField::read(&self.count, cx).map(|n| n as u32).filter(|n| *n > 0);

        let sides = ToggleGroup::new("side", "Side of the drawing")
            .option("front", Toggle::new("front", "Front").icon(Icon::Box).small())
            .option("side", Toggle::new("cut-side", "Cut").icon(Icon::ArrowsHorizontal).small())
            .chosen([if self.side { "side" } else { "front" }])
            .on_change(cx.listener(|this, chosen: &Vec<SharedString>, _, cx| {
                if let Some(one) = chosen.first() {
                    this.side = one == "side";
                    cx.notify();
                }
            }));
        let picture = div()
            .relative()
            .w_full()
            .map(|mut d| {
                d.style().aspect_ratio = Some(380. / 300.);
                d
            })
            .child(
                img(drawing(size, self.side, c.muted_foreground, c.card, c.muted))
                    .absolute()
                    .top_0()
                    .left_0()
                    .size_full(),
            )
            .child(
                div()
                    .absolute()
                    .left(relative((168. + 190.) / 380.))
                    .top(relative(0.47))
                    .font_weight(FontWeight::BOLD)
                    .text_size(t.metrics.fs_small)
                    .child(size.od.to_string()),
            );
        let figure = Card::new()
            .flush()
            .child(
                row(8.)
                    .justify_between()
                    .p(px(12.))
                    .child(sides)
                    .child(Badge::new("Not to scale").variant(BadgeVariant::Outline)),
            )
            .child(picture);

        let mut sizes = Select::new("size", "Size").chosen(size.nps);
        for s in &SIZES {
            let note = match s.stock {
                0 => "On order".to_string(),
                n => format!("{n} in stock"),
            };
            sizes = sizes.choice(Choice::new(s.nps, s.nps).note(note));
        }
        let sizes = sizes.on_change(cx.listener(|this, nps: &SharedString, _, cx| {
            if let Some(at) = SIZES.iter().position(|s| s.nps == nps.as_ref()) {
                this.size = at;
                this.measures.update(cx, |list, cx| list.choose(Some(at), cx));
                cx.notify();
            }
        }));
        let steel = RadioGroup::new("steel", "Steel")
            .chosen(self.grade.clone())
            .across()
            .radio(Radio::new("carbon", "Carbon steel").note("ASTM A105, black"))
            .radio(Radio::new("stainless", "Stainless").note("ASTM A182, 304L"))
            .on_change(cx.listener(|this, grade: &SharedString, _, cx| {
                this.grade = grade.clone();
                cx.notify();
            }));
        let (nps, kg) = (size.nps, size.kg);
        let add = Button::new("add", "Add to quotation").icon(Icon::Plus).full().disabled(count.is_none()).on_click(
            move |_, window, cx| {
                let n = count.unwrap_or(0);
                toast(
                    Toast::new(format!("{n} flanges in the quotation"))
                        .text(format!("{nps}, {:.0} kg", n as f32 * kg))
                        .tone(Tone::Success),
                    window,
                    cx,
                );
            },
        );
        let keep = Toggle::new("keep", "Keep in my list").icon_only(Icon::Heart).on(self.kept).on_change(cx.listener(
            |this, on: &bool, _, cx| {
                this.kept = *on;
                cx.notify();
            },
        ));
        let stock = Meter::new("stock", "In stock, warehouse 1", size.stock as f32)
            .ends(0., 320.)
            .words(format!("{} pieces", size.stock))
            .tone(match size.stock {
                0 => MeterTone::Destructive,
                1..=100 => MeterTone::Warning,
                _ => MeterTone::Success,
            });
        let head = col(4.).child(title("Weld neck flange, 150#", 28., cx)).child(
            div()
                .flex()
                .flex_wrap()
                .gap(px(4.))
                .text_color(c.muted_foreground)
                .child("Raised face, to ASME B16.5. Fits a")
                .child(
                    PreviewCard::new("gasket", "spiral gasket").child(
                        row(12.).child(Glyph::new(glyphs::GASKET).size(px(44.)).colour(c.link)).child(
                            col(0.)
                                .child(
                                    div()
                                        .font_weight(FontWeight::SEMIBOLD)
                                        .child(format!("Spiral gasket {}", size.nps)),
                                )
                                .child(quiet("Graphite, 304 ring. 1,240 in stock.", cx)),
                        ),
                    ),
                )
                .child("of the same size."),
        );
        let choose = col(20.)
            .child(head)
            .child(col(6.).child(div().font_weight(FontWeight::SEMIBOLD).child("Size")).child(sizes))
            .child(col(6.).child(div().font_weight(FontWeight::SEMIBOLD).child("Steel")).child(steel))
            .child(
                div()
                    .flex()
                    .items_end()
                    .gap(px(12.))
                    .child(
                        div().w(px(160.)).child(
                            Field::new("pieces")
                                .label("Pieces")
                                .child(NumberField::new(&self.count, "Pieces").min(1.).max(999.)),
                        ),
                    )
                    .child(div().flex_1().flex().child(add))
                    .child(keep),
            )
            .child(stock);

        let tabs = Tabs::new("about", self.tab.clone())
            .tab(Tab::new("sizes", "Sizes"))
            .tab(Tab::new("facts", "Facts"))
            .tab(Tab::new("papers", "Papers"))
            .tab(Tab::new("remarks", "Remarks"))
            .on_change(cx.listener(|this, tab: &SharedString, _, cx| {
                this.tab = tab.clone();
                cx.notify();
            }));
        let about = self.about(cx);
        AppShell::new(&self.shell, "product")
            .crumb("Home", Some("dashboard"))
            .crumb("Products", Some("product"))
            .crumb("Weld neck flange", None)
            .child(
                columns(wide, gap)
                    .when(wide, |d| d.items_start())
                    .child(share(wide, 1.15).child(figure))
                    .child(share(wide, 1.).child(choose)),
            )
            .child(tabs)
            .child(about)
    }
}
