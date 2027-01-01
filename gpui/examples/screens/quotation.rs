//! A new quotation: for whom, the goods, how they travel and what they cost. The customers are searched as a server would,
//! with a wait; all of them are invented. Needs `app_shell.rs`.
use super::app_shell::{AppShell, Shell, col, columns, row, shell};
use gpui::prelude::*;
use gpui::{AnyElement, Context, Entity, FontWeight, SharedString, Window, div, px};
use paradise_gpui::*;
use std::time::Duration;

/// Id, name, city, terms.
const CUSTOMERS: [(&str, &str, &str, &str); 7] = [
    ("acme", "Acme Refinery", "Port Example", "in 30 days"),
    ("contoso", "Contoso Water", "Lake Sample", "in 45 days"),
    ("fabrikam", "Fabrikam Power", "Mount Demo", "in 30 days"),
    ("litware", "Litware Chemical", "Port Example", "in 14 days"),
    ("northwind", "Northwind Shipyard", "Bay of Test", "in 60 days"),
    ("proseware", "Proseware Mills", "Mount Demo", "in advance"),
    ("tailspin", "Tailspin Foods", "Lake Sample", "in 30 days"),
];
const SUBJECTS: [&str; 5] = [
    "Pipe for the yearly stop",
    "Flanges for line 2",
    "Valves for the pump house",
    "Spare gaskets",
    "Steel for the new hall",
];
const PAPERS: [&str; 6] = [
    "Mill certificate",
    "Certificate of origin",
    "Packing list",
    "Inspection report",
    "Paint report",
    "Dimension report",
];
/// Value, name, unit, price.
const GOODS: [(&str, &str, &str, u32); 5] = [
    ("pipe-6", "Seamless pipe 6 in, SCH 40", "m", 58),
    ("flange-4", "Weld neck flange 4 in, 150#", "pcs", 41),
    ("elbow-6", "Elbow 90, 6 in, long radius", "pcs", 36),
    ("valve-8", "Butterfly valve 8 in", "pcs", 312),
    ("gasket-6", "Spiral gasket 6 in", "pcs", 7),
];

fn goods(value: &str) -> (&'static str, &'static str, &'static str, u32) {
    GOODS.into_iter().find(|g| g.0 == value).unwrap_or(GOODS[0])
}
fn money(n: u32) -> String {
    let text = n.to_string();
    let mut out = String::new();
    for (i, digit) in text.chars().enumerate() {
        if i > 0 && (text.len() - i).is_multiple_of(3) {
            out.push(',');
        }
        out.push(digit);
    }
    format!("${out}")
}
/// What the lines cost with a discount in percent.
fn sum(lines: &[(&str, u32)], less: u32) -> u32 {
    let all: u32 = lines.iter().map(|(value, count)| goods(value).3 * count).sum();
    (all * (100 - less) + 50) / 100
}

/// An icon of your own, as one line of a path.
fn stroke(path: &str) -> Icon {
    let svg = format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="{path}"/></svg>"##
    );
    Icon::svg(svg.into_bytes())
}

struct Line {
    key: usize,
    goods: SharedString,
    count: Entity<InputState>,
}
struct Upload {
    name: SharedString,
    size: u64,
    progress: f32,
}

pub struct Quotation {
    shell: Entity<Shell>,
    customer: Option<usize>,
    search: Entity<InputState>,
    /// What was typed last, so that an older search that comes back late is dropped.
    asked: usize,
    searching: bool,
    found: Vec<usize>,
    contact: Entity<InputState>,
    subject: Entity<InputState>,
    wrong_contact: Option<&'static str>,
    lines: Vec<Line>,
    next: usize,
    until: Option<Date>,
    hour: Entity<InputState>,
    ship: SharedString,
    papers: Vec<SharedString>,
    papers_search: Entity<InputState>,
    bold: bool,
    italic: bool,
    note: Entity<TextareaState>,
    files: Vec<Upload>,
    less: u32,
    remind: bool,
    preview: Entity<DialogState>,
    sent: Entity<DialogState>,
}

impl Quotation {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let search = cx.new(|cx| InputState::new(window, cx).placeholder("Name or city").default_value(label(2)));
        cx.subscribe_in(&search, window, |this, search, event: &InputEvent, _, cx| {
            if matches!(event, InputEvent::Change) {
                let words = search.read(cx).value().to_string();
                this.look_for(words, cx);
            }
        })
        .detach();
        let contact = cx.new(|cx| {
            InputState::new(window, cx).placeholder("name@example.com").default_value("buying@fabrikam.example")
        });
        let subject = cx.new(|cx| {
            InputState::new(window, cx).placeholder("What is it about?").default_value("Pipe for the yearly stop")
        });
        let papers_search = cx.new(|cx| InputState::new(window, cx).placeholder("Choose papers"));
        let hour = cx.new(|cx| InputState::new(window, cx).default_value("08:30"));
        let note = cx.new(|cx| {
            TextareaState::new(window, cx)
                .auto_grow(3, 8)
                .default_value("End caps on every pipe. The first 120 metres can leave in the first week of January.")
        });
        let mut this = Self {
            shell: shell(window, cx),
            customer: Some(2),
            search,
            asked: 0,
            searching: false,
            found: vec![2],
            contact,
            subject,
            wrong_contact: None,
            lines: vec![],
            next: 0,
            until: Some(Date::new(2027, 1, 29)),
            hour,
            ship: "ours".into(),
            papers: vec!["Mill certificate".into(), "Packing list".into()],
            papers_search,
            bold: false,
            italic: false,
            note,
            files: vec![Upload { name: "asked-by-mail.pdf".into(), size: 412_000, progress: 1. }],
            less: 5,
            remind: true,
            preview: cx.new(DialogState::new),
            sent: cx.new(DialogState::new),
        };
        this.add_line("pipe-6", 240, window, cx);
        this.add_line("elbow-6", 24, window, cx);
        this
    }
    fn add_line(&mut self, goods: &'static str, count: u32, window: &mut Window, cx: &mut Context<Self>) {
        let count = cx.new(|cx| InputState::new(window, cx).default_value(count.to_string()));
        cx.observe(&count, |_, _, cx| cx.notify()).detach();
        self.next += 1;
        self.lines.push(Line { key: self.next, goods: goods.into(), count });
        cx.notify();
    }
    /// The search takes a moment, as one on a server does.
    fn look_for(&mut self, words: String, cx: &mut Context<Self>) {
        self.asked += 1;
        let asked = self.asked;
        let words = words.to_lowercase();
        if words.trim().is_empty() || self.customer.is_some_and(|at| label(at).to_lowercase() == words) {
            self.searching = false;
            cx.notify();
            return;
        }
        self.searching = true;
        cx.notify();
        cx.spawn(async move |this, cx| {
            cx.background_executor().timer(Duration::from_millis(450)).await;
            this.update(cx, |this, cx| {
                if this.asked != asked {
                    return;
                }
                this.searching = false;
                this.found = (0..CUSTOMERS.len()).filter(|at| label(*at).to_lowercase().contains(&words)).collect();
                cx.notify();
            })
            .ok();
        })
        .detach();
    }
    fn upload(&mut self, paths: &[std::path::PathBuf], cx: &mut Context<Self>) {
        for path in paths {
            let name = path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
            let size = std::fs::metadata(path).map(|m| m.len()).unwrap_or(0);
            self.files.push(Upload { name: name.into(), size, progress: 0. });
        }
        cx.notify();
        cx.spawn(async move |this, cx| {
            loop {
                cx.background_executor().timer(Duration::from_millis(200)).await;
                let busy = this.update(cx, |this, cx| {
                    this.files.iter_mut().for_each(|f| f.progress = (f.progress + 0.2).min(1.));
                    cx.notify();
                    this.files.iter().any(|f| f.progress < 1.)
                });
                if !matches!(busy, Ok(true)) {
                    break;
                }
            }
        })
        .detach();
    }
    fn counted(&self, cx: &Context<Self>) -> Vec<(&'static str, u32)> {
        self.lines
            .iter()
            .map(|l| (goods(&l.goods).0, NumberField::read(&l.count, cx).map_or(0, |n| n as u32)))
            .collect()
    }
    fn send(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let mail = self.contact.read(cx).value().to_string();
        self.wrong_contact = if mail.trim().is_empty() {
            Some("Who gets the quotation?")
        } else if !mail.split_once('@').is_some_and(|(a, b)| !a.is_empty() && b.contains('.')) {
            Some("That is not a mail address")
        } else {
            None
        };
        if self.wrong_contact.is_none() && self.customer.is_some() && self.until.is_some() {
            self.sent.update(cx, |d, cx| d.open(window, cx));
        }
        cx.notify();
    }

    fn for_whom(&self, wide: bool, cx: &mut Context<Self>) -> Card {
        let mut customer = Combobox::new("customer", &self.search, "Customer")
            .loading(self.searching)
            .empty("No customer with that name");
        for &at in &self.found {
            customer = customer.choice(Choice::new(CUSTOMERS[at].0, label(at)));
        }
        let customer = customer.chosen(self.customer.map(|at| CUSTOMERS[at].0)).on_change(cx.listener(
            |this, values: &Vec<SharedString>, _, cx| {
                this.customer = values.first().and_then(|v| CUSTOMERS.iter().position(|c| c.0 == v.as_ref()));
                cx.notify();
            },
        ));
        let terms = match self.customer {
            Some(at) => format!("Pays {}", CUSTOMERS[at].3),
            None => "Its terms come along".into(),
        };
        Card::new().title("For whom").child(
            col(16.)
                .child(
                    columns(wide, px(16.))
                        .when(wide, |d| d.items_start())
                        .child(
                            cell(wide).child(
                                Field::new("customer-field")
                                    .label("Customer")
                                    .help(terms)
                                    .error(self.customer.is_none().then_some("Choose a customer"))
                                    .child(customer),
                            ),
                        )
                        .child(cell(wide).child(
                            Field::new("contact-field").label("Contact").error(self.wrong_contact).child(
                                TextInput::new(&self.contact).label("Contact").invalid(self.wrong_contact.is_some()),
                            ),
                        )),
                )
                .child(
                    Field::new("subject-field")
                        .label("Subject")
                        .child(Autocomplete::new("subject", &self.subject, "Subject").suggestions(SUBJECTS)),
                ),
        )
    }

    fn the_goods(&self, wide: bool, cx: &mut Context<Self>) -> Card {
        let muted = Theme::of(cx).colours.border;
        let only = self.lines.len() == 1;
        let lines: Vec<AnyElement> = self
            .lines
            .iter()
            .map(|line| {
                let key = line.key;
                let (_, name, unit, price) = goods(&line.goods);
                let count = NumberField::read(&line.count, cx).map_or(0, |n| n as u32);
                let mut select = Select::new(("goods", key), "Goods").chosen(line.goods.clone());
                for g in GOODS {
                    select = select.choice(Choice::new(g.0, g.1));
                }
                let select = select.on_change(cx.listener(move |this, value: &SharedString, _, cx| {
                    if let Some(line) = this.lines.iter_mut().find(|l| l.key == key) {
                        line.goods = value.clone();
                        cx.notify();
                    }
                }));
                let number = NumberField::new(&line.count, "How many").unit(unit).min(1.);
                let amount = div().w(px(80.)).flex_none().text_right().font_weight(FontWeight::SEMIBOLD);
                let remove = IconButton::new(("remove", key), Icon::Trash, format!("Remove {name}"))
                    .disabled(only)
                    .on_click(cx.listener(move |this, _, _, cx| {
                        this.lines.retain(|l| l.key != key);
                        cx.notify();
                    }));
                let what = div().flex_1().min_w_0().child(select);
                let amount = amount.child(money(count * price));
                let all = if wide {
                    row(8.).child(what).child(div().w(px(176.)).child(number)).child(amount).child(remove)
                } else {
                    col(8.)
                        .child(row(8.).child(what).child(remove))
                        .child(row(8.).justify_between().child(div().w(px(176.)).child(number)).child(amount))
                };
                all.pb(px(12.)).border_b_1().border_color(muted).into_any_element()
            })
            .collect();
        let words = if only { "1 line".to_string() } else { format!("{} lines", self.lines.len()) };
        Card::new().title("Goods").text(words).child(
            col(12.).children(lines).child(
                div().flex().child(
                    Button::new("add-line", "Add a line")
                        .variant(ButtonVariant::Outline)
                        .icon(Icon::Plus)
                        .on_click(cx.listener(|this, _, window, cx| this.add_line("gasket-6", 10, window, cx))),
                ),
            ),
        )
    }

    fn delivery(&self, wide: bool, cx: &mut Context<Self>) -> Card {
        let entity = cx.entity();
        let until = DatePicker::new("until", "Good until")
            .value(self.until)
            .invalid(self.until.is_none())
            .disabled_days(|day| day < Date::new(2026, 12, 30))
            .on_change(cx.listener(|this, value: &Option<(Date, Option<Date>)>, _, cx| {
                this.until = value.map(|v| v.0);
                cx.notify();
            }));
        let ship = RadioGroup::new("transport", "Transport")
            .chosen(self.ship.clone())
            .across()
            .radio(Radio::new("ours", "Our truck"))
            .radio(Radio::new("theirs", "They fetch it"))
            .radio(Radio::new("sea", "By sea"))
            .on_change(cx.listener(|this, value: &SharedString, _, cx| {
                this.ship = value.clone();
                cx.notify();
            }));
        let mut papers = Combobox::new("papers", &self.papers_search, "Papers with the goods").many();
        for paper in PAPERS {
            papers = papers.choice(Choice::new(paper, paper));
        }
        let papers =
            papers.chosen(self.papers.clone()).on_change(cx.listener(|this, values: &Vec<SharedString>, _, cx| {
                this.papers = values.clone();
                cx.notify();
            }));
        let letters = Toolbar::new("letters", "Letters")
            .child(
                Toggle::new("bold", "Bold")
                    .icon_only(stroke("M7 5h6a3.5 3.5 0 0 1 0 7H7zM13 12h1a3.5 3.5 0 0 1 0 7H7v-7"))
                    .small()
                    .on(self.bold)
                    .on_change(cx.listener(|this, on: &bool, _, cx| {
                        this.bold = *on;
                        cx.notify();
                    })),
            )
            .child(
                Toggle::new("italic", "Italic")
                    .icon_only(stroke("M11 5h6M7 19h6M14 5l-4 14"))
                    .small()
                    .on(self.italic)
                    .on_change(cx.listener(|this, on: &bool, _, cx| {
                        this.italic = *on;
                        cx.notify();
                    })),
            )
            .line()
            .child(
                IconButton::new("list", stroke("M9 6h11M9 12h11M9 18h11M5 6h.01M5 12h.01M5 18h.01"), "List")
                    .size(ButtonSize::Small),
            );
        let remarks = div()
            .w_full()
            .when(self.bold, |d| d.font_weight(FontWeight::BOLD))
            .when(self.italic, |d| d.italic())
            .child(Textarea::new(&self.note).label("Remarks"));
        let upload = FileUpload::new("asked")
            .accept(["pdf", "xlsx", "png", "jpg", "jpeg", "webp"])
            .max_size(20_000_000)
            .note("PDF, Excel or pictures, up to 20 MB")
            .on_files(move |paths, _, cx| entity.update(cx, |this, cx| this.upload(paths, cx)))
            .on_refused(|refused, window, cx| {
                if let Some((path, why)) = refused.first() {
                    let name = path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
                    toast(Toast::new(format!("{name} was not added")).text(why.clone()).tone(Tone::Error), window, cx);
                }
            });
        let files = self.files.iter().enumerate().map(|(i, file)| {
            let name = file.name.clone();
            let item = FileItem::new(("file", i), file.name.clone()).size(file.size).on_remove({
                let entity = cx.entity();
                move |_, cx| {
                    entity.update(cx, |this, cx| {
                        this.files.retain(|f| f.name != name);
                        cx.notify();
                    })
                }
            });
            if file.progress < 1. { item.progress(file.progress) } else { item }
        });
        Card::new().title("Delivery and papers").child(
            col(20.)
                .child(
                    columns(wide, px(16.))
                        .when(wide, |d| d.items_start())
                        .child(cell(wide).child(Field::new("until-field").label("Good until").child(until)))
                        .child(
                            cell(wide).child(
                                Field::new("hour-field")
                                    .label("Unload from")
                                    .child(TimeField::new(&self.hour, "Unload from")),
                            ),
                        ),
                )
                .child(col(8.).child(div().font_weight(FontWeight::SEMIBOLD).child("Transport")).child(ship))
                .child(Field::new("papers-field").label("Papers with the goods").optional().child(papers))
                .child(
                    Field::new("note-field")
                        .label("Remarks")
                        .optional()
                        .child(col(6.).w_full().child(letters).child(remarks)),
                )
                .child(upload)
                .child(col(8.).children(files)),
        )
    }

    fn price(&self, cx: &mut Context<Self>) -> Card {
        let lines = self.counted(cx);
        let (all, total) = (sum(&lines, 0), sum(&lines, self.less));
        let ink = Theme::of(cx).colours.foreground;
        let discount = Slider::new("discount", "Discount")
            .value(self.less as f32)
            .ends(0., 15.)
            .step(1.)
            .words(|v| format!("{v:.0}%").into())
            .on_change(cx.listener(|this, values: &Vec<f32>, _, cx| {
                this.less = values.first().map_or(0, |v| v.round() as u32);
                cx.notify();
            }));
        Card::new().title("Price").child(
            col(16.)
                .child(discount)
                .child(
                    DescriptionList::new()
                        .item("Goods", money(all))
                        .item("Discount", format!("−{}", money(all - total)))
                        .item("Transport", if self.ship == "ours" { "Included" } else { "Not included" }),
                )
                .child(
                    row(8.)
                        .justify_between()
                        .items_baseline()
                        .pt(px(12.))
                        .border_t_2()
                        .border_color(ink)
                        .child(div().font_weight(FontWeight::SEMIBOLD).child("Total"))
                        .child(super::app_shell::title(money(total), 24., cx)),
                )
                .child(Switch::new("remind", "Remind me after a week").on(self.remind).on_change(cx.listener(
                    |this, on: &bool, _, cx| {
                        this.remind = *on;
                        cx.notify();
                    },
                )))
                .child(
                    col(8.)
                        .child(
                            Button::new("send", "Send quotation")
                                .icon(Icon::Send)
                                .full()
                                .on_click(cx.listener(|this, _, window, cx| this.send(window, cx))),
                        )
                        .child(
                            Button::new("preview", "Preview")
                                .variant(ButtonVariant::Outline)
                                .icon(Icon::Eye)
                                .full()
                                .on_click(cx.listener(|this, _, window, cx| {
                                    this.preview.update(cx, |d, cx| d.open(window, cx));
                                })),
                        )
                        .child(
                            Button::new("draft", "Keep draft")
                                .variant(ButtonVariant::Ghost)
                                .icon(stroke("M6 4h10l4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M10 14a2 2 0 1 0 4 0a2 2 0 1 0-4 0M14 4v4H8V4"))
                                .full()
                                .on_click(|_, window, cx| {
                                    toast(Toast::new("The draft is kept").tone(Tone::Success), window, cx);
                                }),
                        ),
                ),
        )
    }

    fn menus(&self) -> Menubar {
        let menu = |id: &'static str, words: &'static str| {
            Menu::new(id, Button::new((id, 0usize), words).variant(ButtonVariant::Ghost).size(ButtonSize::Small))
        };
        let preview = self.preview.clone();
        Menubar::new("quotation-menus")
            .menu(
                menu("file", "File")
                    .item(MenuItem::new("Keep draft").keys("Ctrl S"))
                    .item(MenuItem::new("Start from an older one"))
                    .line()
                    .item(MenuItem::new("Throw away").danger()),
            )
            .menu(
                menu("edit", "Edit")
                    .item(MenuItem::new("Undo").keys("Ctrl Z"))
                    .item(MenuItem::new("Redo").disabled(true)),
            )
            .menu(
                menu("view", "View").item(
                    MenuItem::new("As the customer sees it")
                        .on_click(move |window, cx| preview.update(cx, |d, cx| d.open(window, cx))),
                ),
            )
    }

    fn dialogs(&self, cx: &mut Context<Self>) -> [Dialog; 2] {
        let lines = self.counted(cx);
        let customer = self.customer.map_or("the customer", |at| CUSTOMERS[at].1);
        let mut seen = DescriptionList::new();
        for (value, count) in &lines {
            let (_, name, unit, _) = goods(value);
            seen = seen.item(format!("{count} {unit}"), name);
        }
        let papers = if self.papers.is_empty() { "None".into() } else { self.papers.join(", ") };
        let seen = seen.item("Papers", papers).item("Total", money(sum(&lines, self.less)));
        let close = |id: &'static str, words: &'static str, state: &Entity<DialogState>| {
            let state = state.clone();
            Button::new(id, words).on_click(move |_, window, cx| state.update(cx, |d, cx| d.close(window, cx)))
        };
        [
            Dialog::new(&self.preview, "Quotation QT-339")
                .text(format!("As {customer} gets it."))
                .child(seen)
                .footer(close("back", "Back to the form", &self.preview).variant(ButtonVariant::Outline)),
            Dialog::new(&self.sent, "The quotation is on its way").size(DialogSize::Small).child(
                Empty::new(format!("You hear from us when {customer} opens it."))
                    .picture(Drawing::new(DrawingName::Packed).height(px(144.)))
                    .child(close("done", "Done", &self.sent)),
            ),
        ]
    }
}
fn label(at: usize) -> String {
    format!("{}, {}", CUSTOMERS[at].1, CUSTOMERS[at].2)
}
/// One of two things side by side.
fn cell(wide: bool) -> gpui::Div {
    div().min_w_0().map(|mut d| {
        if wide {
            d.style().flex_grow = Some(1.);
            d.flex_basis(px(0.))
        } else {
            d.w_full()
        }
    })
}

impl Render for Quotation {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let gap = Theme::of(cx).metrics.gap_box;
        let width = window.viewport_size().width;
        let (beside, wide) = (width >= px(1100.), width >= px(900.));
        let form = col(0.)
            .gap(gap)
            .min_w_0()
            .child(self.for_whom(wide, cx))
            .child(self.the_goods(wide, cx))
            .child(self.delivery(wide, cx));
        let price = self.price(cx);
        let head = PageHeader::new("New quotation")
            .note("QT-339, kept as a draft a minute ago")
            .when(wide, |h| h.child(self.menus()));
        let steps = Stepper::new("steps")
            .step("Asked")
            .step("Price")
            .step("Sent")
            .step("Answer")
            .current(1)
            .on_step(|_, _, _| {});
        AppShell::new(&self.shell, "quotation")
            .crumb("Home", Some("dashboard"))
            .crumb("Quotations", Some("quotation"))
            .crumb("New", None)
            .child(head)
            .child(steps)
            .child(
                columns(beside, gap)
                    .when(beside, |d| d.items_start())
                    .child(if beside { div().flex_1().min_w_0().child(form) } else { div().w_full().child(form) })
                    .child(div().when(beside, |d| d.w(px(320.)).flex_none()).child(price)),
            )
            .children(self.dialogs(cx))
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn the_total_takes_the_discount() {
        let lines = [("pipe-6", 240), ("elbow-6", 24)];
        assert_eq!(super::sum(&lines, 0), 14_784);
        assert_eq!(super::sum(&lines, 5), 14_045);
        assert_eq!(super::money(14_045), "$14,045");
    }
}
