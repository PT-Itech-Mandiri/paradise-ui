//! Conversations with customers and colleagues: the list at the left, the one that is open beside it. All of it is
//! invented. Needs `app_shell.rs`.
use super::app_shell::{AppShell, Shell, col, quiet, row, shell, title};
use gpui::prelude::*;
use gpui::{Context, Entity, FontWeight, ScrollHandle, SharedString, Window, div, px};
use paradise_gpui::*;
use std::time::Duration;

const FACES: [&str; 8] = ["👍", "🙏", "✅", "🚚", "📦", "🎉", "👀", "🔧"];

struct Talk {
    id: &'static str,
    name: &'static str,
    about: &'static str,
    last: &'static str,
    time: &'static str,
    unread: usize,
    here: bool,
}
macro_rules! talk {
    ($id:literal, $name:literal, $about:literal, $last:literal, $time:literal, $unread:literal, $here:literal) => {
        Talk { id: $id, name: $name, about: $about, last: $last, time: $time, unread: $unread, here: $here }
    };
}
const TALKS: [Talk; 6] = [
    talk!("acme", "Acme Refinery", "SO-1042, seamless pipe", "Can it be here before noon?", "10:24", 2, true),
    talk!("rudi", "Rudi Elbow", "Warehouse", "Rack B is counted", "09:51", 1, true),
    talk!("contoso", "Contoso Water", "QT-331, butterfly valves", "You: The offer is on its way", "Mon", 0, false),
    talk!("ada", "Ada Flange", "Purchasing", "The 10 inch lands on 11 January", "Mon", 0, true),
    talk!("north", "Northwind Shipyard", "SO-1047, flanges", "Thank you", "22 Dec", 0, false),
    talk!("tail", "Tailspin Foods", "New customer", "", "21 Dec", 0, false),
];

#[derive(Clone)]
struct Said {
    to: &'static str,
    mine: bool,
    time: &'static str,
    text: SharedString,
    state: Option<Delivery>,
    file: Option<&'static str>,
}
fn first() -> Vec<Said> {
    let said = |to, mine: bool, time, text: &'static str| Said {
        to,
        mine,
        time,
        text: text.into(),
        state: mine.then_some(Delivery::Read),
        file: None,
    };
    let mut list = said("acme", true, "10:06", "36 pipes, 12.4 tons.");
    list.file = Some("SO-1042-packing-list.pdf");
    vec![
        said("acme", false, "10:02", "Good morning. Where is our pipe for the yearly stop?"),
        said("acme", true, "10:05", "Good morning! It is on truck 7 now. I send you the packing list."),
        list,
        said("acme", false, "10:21", "Thanks, that is what we need. The crane is free until 13:00."),
        said("acme", false, "10:24", "Can it be here before noon?"),
        said("rudi", false, "09:51", "Rack B is counted. 4 pipes more than the list says."),
        said("contoso", true, "Mon", "The offer is on its way"),
        said("ada", false, "Mon", "The 10 inch lands on 11 January"),
        said("north", false, "22 Dec", "Thank you"),
    ]
}

pub struct Inbox {
    shell: Entity<Shell>,
    unread_only: bool,
    find: Entity<InputState>,
    /// On a narrow window the list comes first, and one conversation only when it is chosen.
    open: Option<&'static str>,
    said: Vec<Said>,
    text: Entity<TextareaState>,
    loading: bool,
    typing: bool,
    end: ScrollHandle,
}
impl Inbox {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let find = cx.new(|cx| InputState::new(window, cx).placeholder("Search people"));
        cx.observe(&find, |_, _, cx| cx.notify()).detach();
        let text = cx.new(|cx| TextareaState::new(window, cx).auto_grow(1, 6).placeholder("Write a message"));
        cx.observe(&text, |_, _, cx| cx.notify()).detach();
        cx.spawn(async move |this, cx| {
            cx.background_executor().timer(Duration::from_millis(450)).await;
            this.update(cx, |this: &mut Self, cx| {
                this.loading = false;
                this.end.scroll_to_bottom();
                cx.notify();
            })
            .ok();
        })
        .detach();
        Self {
            shell: shell(window, cx),
            unread_only: false,
            find,
            open: None,
            said: first(),
            text,
            loading: true,
            typing: true,
            end: ScrollHandle::new(),
        }
    }
    fn list(&self, now: &str, narrow: bool, cx: &mut Context<Self>) -> gpui::Div {
        let t = Theme::of(cx);
        let c = &t.colours;
        let find = self.find.read(cx).value().to_lowercase();
        let list: Vec<&Talk> = TALKS
            .iter()
            .filter(|one| !self.unread_only || one.unread > 0)
            .filter(|one| one.name.to_lowercase().contains(&find))
            .collect();
        let head = col(10.)
            .p(px(16.))
            .child(title("Inbox", 20., cx))
            .child(InputGroup::new(&self.find).label("Search people").start(Icon::Search))
            .child(
                SegmentedControl::new("which", "Which conversations", if self.unread_only { "unread" } else { "all" })
                    .small()
                    .segment(Segment::new("all", "All"))
                    .segment(Segment::new("unread", "Unread"))
                    .on_change(cx.listener(|this, which: &SharedString, _, cx| {
                        this.unread_only = which == "unread";
                        cx.notify();
                    })),
            );
        let rows: Vec<gpui::AnyElement> = if self.loading {
            (0..4)
                .map(|_| {
                    row(12.)
                        .px(px(8.))
                        .py(px(12.))
                        .child(Skeleton::new().circle(px(36.)))
                        .child(
                            col(6.)
                                .flex_1()
                                .child(Skeleton::new().share(0.66).height(px(14.)))
                                .child(Skeleton::new().height(px(12.))),
                        )
                        .into_any_element()
                })
                .collect()
        } else {
            list.iter()
                .map(|one| {
                    let id = one.id;
                    let trailing = div()
                        .flex()
                        .flex_col()
                        .items_end()
                        .gap(px(4.))
                        .child(quiet(one.time, cx))
                        .when(one.unread > 0, |d| d.child(Badge::new(one.unread.to_string())));
                    let line = ListRow::new(id, one.name)
                        .text(one.last)
                        .leading(Avatar::new(one.name).status(one.here))
                        .trailing(trailing)
                        .chevron(false)
                        .on_click({
                            let me = cx.entity();
                            move |_, cx| {
                                me.update(cx, |this, cx| {
                                    this.open = Some(id);
                                    this.end.scroll_to_bottom();
                                    cx.notify();
                                })
                            }
                        });
                    div()
                        .flex_none()
                        .rounded(t.shape.r_control)
                        .when(one.id == now && !narrow, |d| d.bg(c.accent))
                        .child(line)
                        .into_any_element()
                })
                .collect()
        };
        col(0.)
            .flex_none()
            .h_full()
            .when(!narrow, |d| d.w(px(320.)).border_r_1().border_color(c.border))
            .when(narrow, |d| d.flex_1())
            .child(head)
            .child(
                div()
                    .id("people")
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_h_0()
                    .overflow_y_scroll()
                    .px(px(8.))
                    .pb(px(8.))
                    .children(rows)
                    .when(!self.loading && list.is_empty(), |d| {
                        d.child(Empty::new("Nobody here").picture(Drawing::new(DrawingName::Joint).height(px(96.))))
                    }),
            )
    }
    fn talk(&self, now: &'static str, narrow: bool, cx: &mut Context<Self>) -> gpui::Div {
        let t = Theme::of(cx);
        let c = &t.colours;
        let talk = TALKS.iter().find(|one| one.id == now).unwrap_or(&TALKS[0]);
        let head = row(12.)
            .flex_none()
            .px(px(16.))
            .py(px(10.))
            .border_b_1()
            .border_color(c.border)
            .when(narrow, |d| {
                d.child(IconButton::new("back", Icon::ChevronLeft, "Back to the list").on_click(cx.listener(
                    |this, _, _, cx| {
                        this.open = None;
                        cx.notify();
                    },
                )))
            })
            .child(Avatar::new(talk.name).status(talk.here))
            .child(
                col(0.)
                    .flex_1()
                    .child(div().font_weight(FontWeight::SEMIBOLD).truncate().child(talk.name))
                    .child(quiet(talk.about, cx).truncate()),
            )
            .child(Tooltip::new("call-tip", "Call", IconButton::new("call", Icon::svg(glyphs::PHONE.outline), "Call")))
            .child(Tooltip::new(
                "add-tip",
                "Add someone",
                IconButton::new("add", Icon::svg(glyphs::PERSON.outline), "Add someone"),
            ));

        let messages: Vec<&Said> = self.said.iter().filter(|m| m.to == now).collect();
        let mut thread = col(0.).w_full().max_w(px(768.)).mx_auto().py(px(16.));
        if self.loading {
            thread = thread.items_center().child(div().my(px(40.)).child(Spinner::new("wait").size(px(24.))));
        } else if messages.is_empty() {
            thread = thread.child(
                Empty::new("Say hello")
                    .text(format!("You have not written to {} yet.", talk.name))
                    .picture(Drawing::new(DrawingName::Joint).height(px(96.))),
            );
        } else {
            thread = thread.child(Separator::new().label("Today"));
            for (i, m) in messages.iter().enumerate() {
                let mut bubble = ChatBubble::new(if m.mine { "You" } else { talk.name }, m.time);
                if m.mine {
                    bubble = bubble.mine();
                }
                if i > 0 && messages[i - 1].mine == m.mine {
                    bubble = bubble.follows();
                }
                if let Some(state) = m.state {
                    bubble = bubble.state(state);
                }
                bubble = bubble.child(m.text.clone());
                if let Some(file) = m.file {
                    bubble = bubble.child(
                        div()
                            .my(px(4.))
                            .min_w(px(240.))
                            .text_color(c.card_foreground)
                            .child(FileItem::new(("file", i), file).size(318_000).on_open(|_, _| {})),
                    );
                }
                thread = thread.child(bubble);
            }
            if self.typing && now == "acme" {
                thread = thread.child(ChatTyping::new("Acme Refinery"));
            }
        }

        let me = cx.entity();
        let field = self.text.clone();
        let faces = Popover::new("faces", IconButton::new("faces-open", Icon::Smile, "Faces"))
            .place(Place::Above)
            .width(px(208.))
            .content(move |close, _, _| {
                div().flex().flex_wrap().gap(px(4.)).children(FACES.map(|face| {
                    let (field, close) = (field.clone(), close.clone());
                    Button::new(face, face).variant(ButtonVariant::Ghost).on_click(move |_, window, cx| {
                        field.update(cx, |f, cx| {
                            let next = format!("{}{face}", f.value());
                            f.set_value(next, window, cx)
                        });
                        close(window, cx)
                    })
                }))
            });
        let composer =
            row(8.).items_end().flex_none().p(px(12.)).border_t_1().border_color(c.border).child(faces).child(
                div().flex_1().min_w_0().child(ChatComposer::new("composer", &self.text).on_send(
                    move |message, _, cx| {
                        me.update(cx, |this, cx| {
                            this.said.push(Said {
                                to: now,
                                mine: true,
                                time: "Now",
                                text: message.text.clone(),
                                state: Some(Delivery::Sent),
                                file: None,
                            });
                            this.typing = false;
                            this.end.scroll_to_bottom();
                            cx.notify();
                        });
                        true
                    },
                )),
            );

        col(0.)
            .flex_1()
            .h_full()
            .min_w_0()
            .bg(c.card)
            .child(head)
            .child(
                div()
                    .id("messages")
                    .flex_1()
                    .min_h_0()
                    .overflow_y_scroll()
                    .track_scroll(&self.end)
                    .px(px(16.))
                    .child(thread),
            )
            .child(composer)
    }
}
impl Render for Inbox {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let narrow = window.viewport_size().width < px(1000.);
        // On a wide window the first one is open.
        let now = self.open.unwrap_or("acme");
        let list = (!narrow || self.open.is_none()).then(|| self.list(now, narrow, cx));
        let talk = (!narrow || self.open.is_some()).then(|| self.talk(now, narrow, cx));
        AppShell::new(&self.shell, "inbox")
            .fill()
            .crumb("Home", Some("dashboard"))
            .crumb("Inbox", None)
            .child(div().flex().flex_1().min_h_0().children(list).children(talk))
    }
}
