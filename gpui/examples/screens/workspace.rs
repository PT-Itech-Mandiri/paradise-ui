//! The week of a workshop team: the schedule and the calendar, the notices, a chat, and what changed in a procedure beside
//! the log. The work is invented and the people are roles. Needs `app_shell.rs`.
use super::app_shell::{AppShell, Shell, col, columns, go, share, shell};
use gpui::prelude::*;
use gpui::{AnyElement, Context, Entity, SharedString, Window, div, px};
use paradise_gpui::*;
use std::time::Duration;

const LOG: &str = "08:02 INFO  shift started, bay 2
08:14 INFO  preheat on joint J-14
08:31 WARN  preheat below 100 C, waiting
08:40 INFO  preheat reached 112 C
09:05 ERROR gas flow stopped on station 3
09:09 INFO  gas bottle changed, flow restored
09:48 OK    root pass accepted";
const BEFORE: &str = "process: stick
preheat_c: 80
interpass_max_c: 250
root: 2.5 mm rod
fill: 3.2 mm rod
check: visual";
const AFTER: &str = "process: TIG root, stick fill
preheat_c: 100
interpass_max_c: 250
root: 2.4 mm wire
fill: 3.2 mm rod
check: visual
check: radiography";

fn day(of_january: u8) -> Date {
    Date::new(2027, 1, of_january)
}
/// The day the demo stands on.
const TODAY: u8 = 12;

fn events() -> Vec<CalendarEvent> {
    let one = |id, title, at, tone| CalendarEvent::new(id, title, day(at)).tone(tone);
    vec![
        one("e1", "Toolbox talk", 4, EventTone::Info),
        one("e2", "Crane check", 8, EventTone::Warning),
        one("e3", "Pressure test, line 12", 12, EventTone::Primary),
        one("e4", "Welder ticket renewal", 12, EventTone::Destructive),
        one("e5", "Site visit", 12, EventTone::Success),
        one("e6", "Shutdown window", 18, EventTone::Warning).until(day(21)),
        one("e7", "Handover", 28, EventTone::Success),
    ]
}
fn tasks() -> Vec<Task> {
    let one = |id, name, from, to, tone| Task::new(id, name, day(from), day(to)).tone(tone);
    vec![
        one("t1", "Bevels", 6, 9, EventTone::Success),
        one("t2", "Fit-up line 12", 9, 13, EventTone::Primary),
        one("t3", "Weld spools", 11, 17, EventTone::Primary),
        one("t4", "Radiography", 16, 18, EventTone::Info),
        one("t5", "Paint", 19, 22, EventTone::Warning),
    ]
}
fn notices() -> Vec<Notice> {
    let one = |id, title, text, at, time| Notice::new(id, title, day(at), time).text(text);
    vec![
        one("n1", "Joint J-14 passed", "Inspector signed the sheet", 12, (9, 40)),
        one("n2", "Rod stock is low", "Storekeeper asks to reorder", 12, (8, 5)),
        one("n3", "Drawing revised", "Line 12, revision C", 11, (16, 20)),
        one("n4", "Permit closed", "Hot work in bay 2", 11, (11, 0)).read(),
        one("n5", "New shift plan", "From Monday", 8, (14, 30)).read(),
    ]
}

struct Said {
    from: &'static str,
    time: SharedString,
    text: SharedString,
    mine: bool,
    reactions: Vec<Reaction>,
}
fn said(from: &'static str, time: &'static str, text: &'static str, emoji: &'static str, count: usize) -> Said {
    let mine = from == "You";
    let reactions = vec![Reaction { emoji: emoji.into(), count, mine }];
    Said { from, time: time.into(), text: text.into(), mine, reactions }
}

const VIEWS: [(&str, &str); 4] = [("plan", "Plan"), ("news", "Notices"), ("talk", "Chat"), ("review", "Review")];
fn view_icon(view: &str) -> Icon {
    match view {
        "plan" => Icon::Calendar,
        "news" => Icon::Bell,
        "talk" => Icon::Message,
        _ => Icon::ArrowsHorizontal,
    }
}

pub struct Workspace {
    shell: Entity<Shell>,
    view: SharedString,
    tasks: Vec<Task>,
    kept: Vec<Task>,
    save: SaveState,
    notices: Vec<Notice>,
    talk: Vec<Said>,
    draft: Entity<TextareaState>,
}

impl Workspace {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let draft = cx.new(|cx| TextareaState::new(window, cx).auto_grow(1, 6).placeholder("Write to the team"));
        Self {
            shell: shell(window, cx),
            view: "plan".into(),
            tasks: tasks(),
            kept: tasks(),
            save: SaveState::Clean,
            notices: notices(),
            talk: vec![
                said("Fitter", "09:12", "Spool 3 is tacked. Can someone check the gap?", "👍", 2),
                said("Welder", "09:15", "On my way. Root pass right after.", "🔧", 1),
                said("You", "09:20", "Procedure is updated, see the review tab.", "✅", 3),
            ],
            draft,
        }
    }
    /// Saving, then saved, then the bar goes away.
    fn save(&mut self, cx: &mut Context<Self>) {
        self.kept = self.tasks.clone();
        self.save = SaveState::Saving;
        cx.notify();
        cx.spawn(async move |this, cx| {
            for next in [SaveState::Saved, SaveState::Clean] {
                cx.background_executor().timer(Duration::from_millis(900)).await;
                let went = this.update(cx, |this, cx| {
                    // A change made in the meantime keeps its own word.
                    if matches!(this.save, SaveState::Saving | SaveState::Saved) {
                        this.save = next;
                        cx.notify();
                    }
                });
                if went.is_err() {
                    break;
                }
            }
        })
        .detach();
    }

    fn plan(&self, cx: &mut Context<Self>) -> AnyElement {
        let gantt = Gantt::new("schedule", "Schedule of line 12", self.tasks.clone()).today(day(TODAY)).on_change({
            let this = cx.entity();
            move |tasks, _, cx| {
                let tasks = tasks.clone();
                this.update(cx, |this, cx| {
                    this.tasks = tasks;
                    this.save = SaveState::Unsaved;
                    cx.notify();
                })
            }
        });
        let calendar =
            MonthCalendar::new("calendar", events()).today(day(TODAY)).month(day(1)).on_event(|event, window, cx| {
                toast(Toast::new(event.title.clone()), window, cx);
            });
        col(0.)
            .gap(Theme::of(cx).metrics.gap_box)
            .child(Card::new().title("Schedule").text("Drag a bar, or use the arrow keys").child(gantt))
            .child(Card::new().title("Calendar").child(calendar))
            .into_any_element()
    }

    fn news(&self, cx: &mut Context<Self>) -> AnyElement {
        let list = NotificationList::new("notices", self.notices.clone()).now(day(TODAY)).on_change({
            let this = cx.entity();
            move |notices, _, cx| {
                let notices = notices.clone();
                this.update(cx, |this, cx| {
                    this.notices = notices;
                    cx.notify();
                })
            }
        });
        div().w_full().max_w(px(768.)).child(list).into_any_element()
    }

    fn talk(&self, cx: &mut Context<Self>) -> AnyElement {
        let bubbles: Vec<AnyElement> = self
            .talk
            .iter()
            .enumerate()
            .map(|(i, m)| {
                let reactions = Reactions::new(("reactions", i), m.reactions.clone()).on_change({
                    let this = cx.entity();
                    move |reactions, _, cx| {
                        let reactions = reactions.clone();
                        this.update(cx, |this, cx| {
                            this.talk[i].reactions = reactions;
                            cx.notify();
                        })
                    }
                });
                let t = Theme::of(cx);
                let bubble = ChatBubble::new(m.from, m.time.clone()).child(m.text.clone()).child(
                    div().flex().mt(px(6.)).child(
                        div()
                            .p(px(2.))
                            .rounded(t.shape.r_control)
                            .bg(t.colours.card)
                            .text_color(t.colours.card_foreground)
                            .child(reactions),
                    ),
                );
                if m.mine { bubble.mine() } else { bubble }.into_any_element()
            })
            .collect();
        let composer = ChatComposer::new("write", &self.draft).label("Message").on_send({
            let this = cx.entity();
            move |message, _, cx| {
                let text = if message.text.is_empty() {
                    let names: Vec<String> = message
                        .files
                        .iter()
                        .filter_map(|f| f.file_name().map(|n| n.to_string_lossy().into_owned()))
                        .collect();
                    names.join(", ").into()
                } else {
                    message.text.clone()
                };
                this.update(cx, |this, cx| {
                    this.talk.push(Said { from: "You", time: "Now".into(), text, mine: true, reactions: vec![] });
                    cx.notify();
                });
                true
            }
        });
        div()
            .w_full()
            .max_w(px(768.))
            .child(
                Card::new()
                    .title("Line 12")
                    .text("Fitter, welder and you")
                    .child(col(16.).child(col(8.).children(bubbles)).child(composer)),
            )
            .into_any_element()
    }

    fn review(&self, beside: bool, cx: &mut Context<Self>) -> AnyElement {
        let diff = DiffView::new("procedure", "weld-procedure.yaml", BEFORE, AFTER);
        let log = CodeBlock::new("log", "bay-2.log", LOG).max_height(px(384.)).line_tone(|line, _| {
            [(" ERROR ", LineTone::Error), (" WARN ", LineTone::Warning), (" OK ", LineTone::Success)]
                .into_iter()
                .find_map(|(mark, tone)| line.contains(mark).then_some(tone))
        });
        columns(beside, Theme::of(cx).metrics.gap_box)
            .when(beside, |d| d.items_start())
            .child(share(beside, 1.).child(diff))
            .child(share(beside, 1.).child(log))
            .into_any_element()
    }
}

impl Render for Workspace {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let width = window.viewport_size().width;
        // A phone has the sections in a bar at the bottom, a desk has them over the page.
        let phone = width < px(768.);
        let unread = self.notices.iter().filter(|n| !n.read).count();
        let body = match self.view.as_ref() {
            "news" => self.news(cx),
            "talk" => self.talk(cx),
            "review" => self.review(width >= px(1280.), cx),
            _ => self.plan(cx),
        };
        let account = UserMenu::new("site-lead", "Site lead")
            .email("lead@example.com")
            .status(true)
            .place(Place::BelowEnd)
            .item(MenuItem::new("Profile").on_click(|w, cx| go("settings", w, cx)))
            .item(MenuItem::new("Settings").icon(Icon::Settings).on_click(|w, cx| go("settings", w, cx)))
            .on_sign_out(|w, cx| go("sign-in", w, cx));
        let head = PageHeader::new("Workspace")
            .note("The week of the piping team")
            .child(ThemeSwitcher::new("theme").icons_only().small());
        let mut sections = SegmentedControl::new("sections", "Section", self.view.clone());
        for (id, words) in VIEWS {
            sections = sections.segment(Segment::new(id, words).icon(view_icon(id)));
        }
        let sections = sections.on_change({
            let this = cx.entity();
            move |view, _, cx| {
                let view = view.clone();
                this.update(cx, |this, cx| {
                    this.view = view;
                    cx.notify();
                })
            }
        });
        let bar = SaveBar::new(self.save)
            .on_save({
                let this = cx.entity();
                move |_, cx| this.update(cx, |this, cx| this.save(cx))
            })
            .on_discard({
                let this = cx.entity();
                move |_, cx| {
                    this.update(cx, |this, cx| {
                        this.tasks = this.kept.clone();
                        this.save = SaveState::Clean;
                        cx.notify();
                    })
                }
            });
        let mut bottom = BottomBar::new("bottom-sections");
        for (id, words) in VIEWS {
            let this = cx.entity();
            bottom = bottom.item(
                BottomBarItem::new(words, view_icon(id), move |_, cx| {
                    this.update(cx, |this, cx| {
                        this.view = id.into();
                        cx.notify();
                    })
                })
                .active(self.view == id)
                .badge(if id == "news" { unread } else { 0 }),
            );
        }
        AppShell::new(&self.shell, "workspace")
            .crumb("Home", Some("dashboard"))
            .crumb("Workspace", None)
            .account(account)
            .child(head)
            .when(!phone, |page| page.child(div().flex().child(sections)))
            .child(body)
            .floor(div().flex().justify_center().px(px(16.)).child(bar))
            .when(phone, |page| page.floor(bottom))
    }
}
