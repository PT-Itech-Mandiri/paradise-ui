//! The settings: the profile, what is told, how it looks, the places of the goods and the team. Light or dark changes the
//! app at once. All names are invented. Needs `app_shell.rs`.
use super::app_shell::{AppShell, Shell, col, columns, quiet, row, shell};
use gpui::prelude::*;
use gpui::{AnyElement, Context, Entity, FontWeight, SharedString, Window, div, px};
use paradise_gpui::*;

/// Id, name, what is in it.
const PLACES: [(&str, &str, &str); 10] = [
    ("w1", "Warehouse 1", "1,240 t"),
    ("w1a", "Rack A, pipe to 4 in", "310 t"),
    ("w1b", "Rack B, pipe over 4 in", "560 t"),
    ("w1c", "Rack C, fittings", "370 t"),
    ("w2", "Warehouse 2", "610 t"),
    ("w2a", "Valves", "180 t"),
    ("w2b", "Gaskets and bolts", "430 t"),
    ("yard", "Yard", "890 t"),
    ("yp", "Plate", "520 t"),
    ("yb", "Beam", "370 t"),
];
const NOTICES: [(&str, &str, &str); 4] = [
    ("late", "An order is late", "At once"),
    ("asked", "A customer asks for a price", "At once"),
    ("stock", "Something is below its least stock", "Once a day"),
    ("week", "Numbers of the week", "Monday at 8:00"),
];
const TEAM: [(&str, &str, &str); 4] = [
    ("Mira Gasket", "mira@example.com", "owner"),
    ("Rudi Elbow", "rudi@example.com", "stock"),
    ("Tom Valve", "tom@example.com", "sales"),
    ("Ada Flange", "ada@example.com", "sales"),
];
const ROLES: [(&str, &str); 4] =
    [("owner", "Owner"), ("sales", "Sales"), ("stock", "Warehouse"), ("look", "Only looks")];
const HOME: [(&str, &str); 4] = [
    ("numbers", "Numbers of the day"),
    ("due", "Orders that are due"),
    ("today", "What happened today"),
    ("rack", "Room in the warehouse"),
];

fn saved(window: &mut Window, cx: &mut gpui::App) {
    toast(Toast::new("Saved").tone(Tone::Success), window, cx);
}

pub struct Settings {
    shell: Entity<Shell>,
    tab: SharedString,
    name: Entity<InputState>,
    mail: Entity<InputState>,
    phone: Entity<InputState>,
    language: SharedString,
    nameless: bool,
    on: Vec<&'static str>,
    ways: [bool; 3],
    hours: (f32, f32),
    time: Entity<InputState>,
    start: SharedString,
    parts: Vec<SharedString>,
    open: Vec<SharedString>,
    place: usize,
    place_name: Entity<InputState>,
    counted: bool,
    roles: [SharedString; 4],
    asking: Entity<DialogState>,
}

impl Settings {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let mut input = |value: &str, placeholder: &str, cx: &mut Context<Self>| {
            let (value, placeholder) = (value.to_string(), placeholder.to_string());
            cx.new(|cx| InputState::new(window, cx).default_value(value).placeholder(placeholder))
        };
        let name = input("Mira Gasket", "", cx);
        let mail = input("mira@example.com", "", cx);
        let phone = input("", "555 0100", cx);
        let time = input("17:00", "", cx);
        let place_name = input(PLACES[2].1, "", cx);
        Self {
            shell: shell(window, cx),
            tab: "me".into(),
            name,
            mail,
            phone,
            language: "en".into(),
            nameless: false,
            on: vec!["late", "asked", "week"],
            ways: [true, true, false],
            hours: (8., 17.),
            time,
            start: "dashboard".into(),
            parts: HOME.iter().map(|p| p.0.into()).collect(),
            open: vec!["w1".into()],
            place: 2,
            place_name,
            counted: true,
            roles: TEAM.map(|t| t.2.into()),
            asking: cx.new(DialogState::new),
        }
    }

    fn profile(&self, wide: bool, cx: &mut Context<Self>) -> Vec<AnyElement> {
        let muted = Theme::of(cx).colours.muted_foreground;
        let pair = |a: Field, b: Field| {
            let cell = |one: Field| {
                let d = div().min_w_0().child(one);
                if wide { d.flex_1() } else { d.w_full() }
            };
            columns(wide, px(16.)).when(wide, |d| d.items_start()).child(cell(a)).child(cell(b))
        };
        let face = row(16.).child(Avatar::new("Mira Gasket").size(AvatarSize::Huge)).child(
            col(6.)
                .child(
                    div().flex().child(
                        Button::new("picture", "Change picture")
                            .variant(ButtonVariant::Outline)
                            .size(ButtonSize::Small)
                            .icon(Icon::Photo),
                    ),
                )
                .child(quiet("PNG or JPEG, up to 2 MB", cx)),
        );
        let language = Select::new("language", "Language")
            .chosen(self.language.clone())
            .choice(Choice::new("en", "English"))
            .choice(Choice::new("id", "Bahasa Indonesia"))
            .on_change(cx.listener(|this, value: &SharedString, _, cx| {
                this.language = value.clone();
                cx.notify();
            }));
        let form = col(20.)
            .child(face)
            .child(pair(
                Field::new("name")
                    .label("Name")
                    .error(self.nameless.then_some("Your colleagues need a name"))
                    .child(TextInput::new(&self.name).label("Name").invalid(self.nameless)),
                Field::new("mail")
                    .label("Mail")
                    .help("Only an owner can change it")
                    .disabled(true)
                    .child(TextInput::new(&self.mail).label("Mail")),
            ))
            .child(pair(
                Field::new("phone")
                    .label("Phone")
                    .optional()
                    .child(InputGroup::new(&self.phone).label("Phone").start(div().text_color(muted).child("+00"))),
                Field::new("language-field").label("Language").child(language),
            ))
            .child(div().flex().justify_end().child(Button::new("save", "Save profile").on_click(cx.listener(
                |this, _, window, cx| {
                    this.nameless = this.name.read(cx).value().trim().is_empty();
                    if !this.nameless {
                        saved(window, cx);
                    }
                    cx.notify();
                },
            ))));
        let asking = self.asking.clone();
        let leave = Card::new().title("Leave the company").text("Your orders stay with the team.").action(
            Button::new("leave", "Leave")
                .variant(ButtonVariant::Destructive)
                .on_click(move |_, window, cx| asking.update(cx, |d, cx| d.open(window, cx))),
        );
        vec![Card::new().child(form).into_any_element(), leave.into_any_element()]
    }

    fn notices(&self, cx: &mut Context<Self>) -> Vec<AnyElement> {
        let all = Checkbox::new("all", "All of them")
            .on(self.on.len() == NOTICES.len())
            .partly(!self.on.is_empty() && self.on.len() < NOTICES.len())
            .on_change(cx.listener(|this, all: &bool, _, cx| {
                this.on = if *all { NOTICES.iter().map(|n| n.0).collect() } else { vec![] };
                cx.notify();
            }));
        let each: Vec<AnyElement> = NOTICES
            .iter()
            .map(|&(id, label, help)| {
                col(2.)
                    .child(Checkbox::new(id, label).on(self.on.contains(&id)).on_change(cx.listener(
                        move |this, on: &bool, _, cx| {
                            this.on.retain(|one| *one != id);
                            if *on {
                                this.on.push(id);
                            }
                            cx.notify();
                        },
                    )))
                    .child(quiet(help, cx).pl(px(30.)))
                    .into_any_element()
            })
            .collect();
        let ways: Vec<AnyElement> = ["Mail", "On this computer", "On my phone"]
            .into_iter()
            .enumerate()
            .map(|(i, way)| {
                Switch::new(("way", i), way)
                    .on(self.ways[i])
                    .on_change(cx.listener(move |this, on: &bool, _, cx| {
                        this.ways[i] = *on;
                        cx.notify();
                    }))
                    .into_any_element()
            })
            .collect();
        let hours = Slider::new("hours", "Only between these hours")
            .ends(0., 24.)
            .step(1.)
            .range(self.hours.0, self.hours.1)
            .words(|v| format!("{v:.0}:00").into())
            .on_change(cx.listener(|this, v: &Vec<f32>, _, cx| {
                if let [from, to] = v[..] {
                    this.hours = (from, to);
                    cx.notify();
                }
            }));
        vec![
            Card::new()
                .title("Tell me when")
                .action(all)
                .child(
                    col(20.)
                        .child(col(14.).children(each))
                        .child(Separator::new().label("How"))
                        .child(col(12.).children(ways))
                        .child(hours)
                        .child(
                            row(12.)
                                .justify_between()
                                .child(label("Numbers of the day at"))
                                .child(div().w(px(160.)).child(TimeField::new(&self.time, "Numbers of the day at"))),
                        ),
                )
                .into_any_element(),
        ]
    }

    fn look(&self, cx: &mut Context<Self>) -> Vec<AnyElement> {
        let mode = if Theme::of(cx).look.mode == Mode::Dark { "dark" } else { "light" };
        let light = SegmentedControl::new("mode", "Light or dark", mode)
            .segment(Segment::new("light", "Light").icon(Icon::Sun))
            .segment(Segment::new("dark", "Dark").icon(Icon::Moon))
            .on_change(|value, _, cx| {
                let dark = value.as_ref() == "dark";
                theme::change(cx, |look| look.mode = if dark { Mode::Dark } else { Mode::Light });
            });
        let first = RadioGroup::new("first", "First page")
            .chosen(self.start.clone())
            .across()
            .radio(Radio::new("dashboard", "Home").note("Numbers and what is due"))
            .radio(Radio::new("orders", "Orders").note("Straight to the list"))
            .radio(Radio::new("last", "Where I was").note("The page I left"))
            .on_change(cx.listener(|this, value: &SharedString, _, cx| {
                this.start = value.clone();
                cx.notify();
            }));
        let mut order = SortableList::new("home-order", "Order of the home page").on_change(cx.listener(
            |this, ids: &Vec<SharedString>, _, cx| {
                this.parts = ids.clone();
                cx.notify();
            },
        ));
        for id in &self.parts {
            let name = HOME.iter().find(|p| p.0 == id.as_ref()).map_or("", |p| p.1);
            order = order.item(SortItem::new(id.clone(), name).child(name));
        }
        vec![
            Card::new()
                .child(
                    col(24.)
                        .child(row(12.).justify_between().child(label("Light or dark")).child(light))
                        .child(col(8.).child(label("First page")).child(first))
                        .child(col(8.).child(label("Order of the home page")).child(order)),
                )
                .into_any_element(),
        ]
    }

    fn places(&self, wide: bool, cx: &mut Context<Self>) -> Vec<AnyElement> {
        let node = |at: usize| TreeNode::new(PLACES[at].0, PLACES[at].1).note(PLACES[at].2);
        let tree = Tree::new("places", "Places")
            .node(node(0).child(node(1)).child(node(2)).child(node(3)))
            .node(node(4).child(node(5)).child(node(6)))
            .node(node(7).child(node(8)).child(node(9)))
            .open(self.open.clone())
            .chosen(PLACES[self.place].0)
            .on_open(cx.listener(|this, open: &Vec<SharedString>, _, cx| {
                this.open = open.clone();
                cx.notify();
            }))
            .on_choose(cx.listener(|this, id: &SharedString, window, cx| {
                if let Some(at) = PLACES.iter().position(|p| p.0 == id.as_ref()) {
                    this.place = at;
                    this.place_name.update(cx, |s, cx| s.set_value(PLACES[at].1, window, cx));
                    cx.notify();
                }
            }));
        let (_, name, note) = PLACES[self.place];
        let one = Card::new().title(name).text(note).child(
            col(16.)
                .child(Field::new("place-name").label("Name").child(TextInput::new(&self.place_name).label("Name")))
                .child(
                    col(8.).child(label("Who may change the stock")).child(AvatarGroup::new(TEAM.map(|t| t.0)).max(3)),
                )
                .child(Checkbox::new("counted", "Count it at the end of the year").on(self.counted).on_change(
                    cx.listener(|this, on: &bool, _, cx| {
                        this.counted = *on;
                        cx.notify();
                    }),
                ))
                .child(
                    div()
                        .flex()
                        .child(Button::new("save-place", "Save place").on_click(|_, window, cx| saved(window, cx))),
                ),
        );
        let list = Card::new().title("Places").child(ScrollArea::new("place-tree").label("Places").child(tree));
        let cell = |one: Card, part: f32| {
            let mut d = div().min_w_0().child(one);
            if wide {
                d.style().flex_grow = Some(part);
                d.flex_basis(px(0.))
            } else {
                d.w_full()
            }
        };
        vec![
            columns(wide, Theme::of(cx).metrics.gap_box)
                .when(wide, |d| d.items_start())
                .child(cell(list, 1.))
                .child(cell(one, 1.2))
                .into_any_element(),
        ]
    }

    fn team(&self, cx: &mut Context<Self>) -> Vec<AnyElement> {
        let mut people = Rows::new("people", "People");
        for (i, &(name, mail, role)) in TEAM.iter().enumerate() {
            let mut select = Select::new(("role", i), format!("Role of {name}"))
                .chosen(self.roles[i].clone())
                .small()
                .disabled(role == "owner");
            for (value, words) in ROLES {
                select = select.choice(Choice::new(value, words));
            }
            let select = select.on_change(cx.listener(move |this, value: &SharedString, _, cx| {
                this.roles[i] = value.clone();
                cx.notify();
            }));
            let text = if role == "owner" { format!("{mail}, you") } else { mail.to_string() };
            people = people.child(
                ListRow::new(("person", i), name)
                    .text(text)
                    .leading(Avatar::new(name).status(role != "stock"))
                    .trailing(div().w(px(144.)).child(select)),
            );
        }
        vec![
            Alert::new("invitation", "One invitation is open")
                .text("Sari Weldneck has not answered since Monday.")
                .into_any_element(),
            Card::new()
                .title("People")
                .action(Button::new("invite", "Invite").size(ButtonSize::Small))
                .child(people)
                .footer(quiet("4 of 10 places are taken", cx))
                .into_any_element(),
        ]
    }
}
fn label(words: &'static str) -> gpui::Div {
    div().font_weight(FontWeight::SEMIBOLD).child(words)
}

impl Render for Settings {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let wide = window.viewport_size().width >= px(900.);
        let gap = Theme::of(cx).metrics.gap_box;
        let tabs = Tabs::new("settings-tabs", self.tab.clone())
            .tab(Tab::new("me", "Profile").icon(Icon::svg(glyphs::PERSON.outline)))
            .tab(Tab::new("news", "Notices").icon(Icon::Bell))
            .tab(Tab::new("look", "Look").icon(Icon::Sun))
            .tab(Tab::new("places", "Places").icon(Icon::svg(glyphs::WAREHOUSE.outline)))
            .tab(Tab::new("team", "Team").icon(Icon::Users))
            .on_change(cx.listener(|this, tab: &SharedString, _, cx| {
                this.tab = tab.clone();
                cx.notify();
            }));
        let (parts, most) = match self.tab.as_ref() {
            "news" => (self.notices(cx), 768.),
            "look" => (self.look(cx), 768.),
            "places" => (self.places(wide, cx), 1024.),
            "team" => (self.team(cx), 768.),
            _ => (self.profile(wide, cx), 768.),
        };
        let leave = AlertDialog::new(&self.asking, "Leave Example Pipe Co.?", "Leave the company")
            .danger()
            .text("You lose the way in at once. Only an owner can ask you back.");
        AppShell::new(&self.shell, "settings")
            .crumb("Home", Some("dashboard"))
            .crumb("Settings", None)
            .child(PageHeader::new("Settings"))
            .child(tabs)
            .child(div().flex().flex_col().gap(gap).w_full().max_w(px(most)).children(parts))
            .child(leave)
    }
}
