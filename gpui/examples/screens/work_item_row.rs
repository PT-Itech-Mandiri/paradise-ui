//! One piece of work as a row, and a list of them with a filter: tick it, press its state to move it on. Copy
//! `work_item_row` into your own screen; the list round it shows it at work.
use super::app_shell::{col, quiet, row};
use gpui::prelude::*;
use gpui::{App, Context, FontWeight, Role, SharedString, Window, div, px};
use paradise_gpui::*;
use std::collections::BTreeSet;
use std::rc::Rc;

#[derive(Clone, Copy, PartialEq)]
pub enum State {
    Backlog,
    Progress,
    Review,
    Done,
}
impl State {
    fn next(self) -> Self {
        match self {
            State::Backlog => State::Progress,
            State::Progress => State::Review,
            State::Review => State::Done,
            State::Done => State::Backlog,
        }
    }
    fn words(self) -> &'static str {
        match self {
            State::Backlog => "Backlog",
            State::Progress => "In progress",
            State::Review => "In review",
            State::Done => "Done",
        }
    }
}
#[derive(Clone, Copy, PartialEq)]
pub enum Priority {
    Urgent,
    High,
    Medium,
    Low,
}

#[derive(Clone)]
pub struct WorkItem {
    pub id: &'static str,
    pub title: &'static str,
    pub state: State,
    pub priority: Priority,
    pub labels: &'static [&'static str],
    pub assignee: &'static str,
    pub due: &'static str,
    pub comments: u32,
}

type Then<T> = Rc<dyn Fn(T, &mut Window, &mut App)>;

fn state_icon(state: State, cx: &App) -> Icon {
    let c = &Theme::of(cx).colours;
    match state {
        State::Backlog => stroke(
            "M8.6 3.7A9 9 0 0 1 15.4 3.7M20.3 8.6a9 9 0 0 1 0 6.8M15.4 20.3a9 9 0 0 1-6.8 0M3.7 15.4a9 9 0 0 1 0-6.8",
        )
        .colour(c.muted_foreground),
        State::Progress => {
            stroke("M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11.5a.5.5 0 1 0 0 1a.5.5 0 1 0 0-1").colour(c.warning)
        }
        State::Review => Icon::Clock.colour(c.info),
        State::Done => Icon::CircleCheck.colour(c.success),
    }
}
/// An icon of your own, as one line of a path.
fn stroke(path: &str) -> Icon {
    let svg = format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="{path}"/></svg>"##
    );
    Icon::svg(svg.into_bytes())
}

/// The row of one piece of work.
pub fn work_item_row(
    item: &WorkItem,
    selected: bool,
    on_select: Then<bool>,
    on_state: Then<()>,
    cx: &App,
) -> gpui::Div {
    let c = &Theme::of(cx).colours;
    let id = item.id;
    let done = item.state == State::Done;
    let (priority, variant) = match item.priority {
        Priority::Urgent => ("Urgent", BadgeVariant::Destructive),
        Priority::High => ("High", BadgeVariant::Warning),
        Priority::Medium => ("Medium", BadgeVariant::Info),
        Priority::Low => ("Low", BadgeVariant::Neutral),
    };
    let flag = if item.priority == Priority::Urgent { Icon::Alert } else { stroke("M5 21V4h13l-3 4 3 4H5") };
    let hover = c.accent.opacity(0.6);
    let small = |icon: Icon, words: String| {
        row(4.).child(icon.size(px(14.)).colour(c.muted_foreground)).child(quiet(words, cx))
    };
    div()
        .flex()
        .flex_wrap()
        .items_center()
        .gap_x(px(12.))
        .gap_y(px(8.))
        .px(px(16.))
        .py(px(10.))
        .when(selected, |d| d.bg(c.accent))
        .hover(move |d| d.bg(hover))
        .child(
            Checkbox::new((id, 0usize), format!("Select {id}"))
                .hide_label()
                .on(selected)
                .on_change(move |on, window, cx| on_select(*on, window, cx)),
        )
        .child(
            // Not an IconButton: that one draws its icon in its own ink, and the state has a colour.
            div()
                .id(SharedString::from(format!("{id}-state")))
                .role(Role::Button)
                .aria_label(format!("{id} status: {}. Activate to advance", item.state.words()))
                .tab_index(0)
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .size(px(28.))
                .rounded(Theme::of(cx).shape.r_item)
                .border_2()
                .border_color(gpui::transparent_black())
                .focus_visible(|d| d.border_color(c.ring))
                .cursor_pointer()
                .hover(|d| d.bg(c.muted))
                .child(state_icon(item.state, cx).size(px(18.)))
                .on_click(move |_, window, cx| on_state((), window, cx)),
        )
        .child(
            quiet(id, cx).flex_none().font_family(Theme::of(cx).fonts.mono.clone()).font_weight(FontWeight::SEMIBOLD),
        )
        .child(
            div()
                .flex_1()
                .min_w(px(176.))
                .font_weight(FontWeight::MEDIUM)
                .when(done, |d| d.text_color(c.muted_foreground).line_through())
                .child(item.title),
        )
        .child(
            div()
                .flex()
                .flex_wrap()
                .items_center()
                .gap(px(8.))
                .children(item.labels.iter().map(|label| Tag::new(SharedString::from(format!("{id}-{label}")), *label)))
                .child(Badge::new(priority).variant(variant).icon(flag))
                .child(small(Icon::Message, item.comments.to_string()))
                .child(small(Icon::Calendar, item.due.to_string()).min_w(px(72.)))
                .child(Avatar::new(item.assignee).size(AvatarSize::Small)),
        )
}

/// Invented work of a yard.
fn sample() -> Vec<WorkItem> {
    vec![
        WorkItem {
            id: "SP-412",
            title: "Verify mill test certificate batch 26B before loading bay 3",
            state: State::Progress,
            priority: Priority::Urgent,
            labels: &["Quality", "Yard"],
            assignee: "Sari Weldneck",
            due: "Today",
            comments: 4,
        },
        WorkItem {
            id: "SP-415",
            title: "Update 12 in S80 seamless pipe weight table on quotation form",
            state: State::Review,
            priority: Priority::High,
            labels: &["Catalogue", "Pricing"],
            assignee: "Budi Reducer",
            due: "Tomorrow",
            comments: 2,
        },
        WorkItem {
            id: "SP-419",
            title: "Schedule crane inspection for rack row B and west gate",
            state: State::Backlog,
            priority: Priority::Medium,
            labels: &["Safety"],
            assignee: "Mira Gasket",
            due: "18 Jan",
            comments: 1,
        },
        WorkItem {
            id: "SP-407",
            title: "Confirm flange gasket kit count for Port Example delivery",
            state: State::Done,
            priority: Priority::Low,
            labels: &["Dispatch"],
            assignee: "Rudi Elbow",
            due: "14 Jan",
            comments: 3,
        },
    ]
}

pub struct WorkItemList {
    items: Vec<WorkItem>,
    filter: SharedString,
    selected: BTreeSet<&'static str>,
}
impl WorkItemList {
    pub fn new(_: &mut Window, _: &mut Context<Self>) -> Self {
        Self { items: sample(), filter: "all".into(), selected: BTreeSet::from(["SP-412"]) }
    }
}
impl Render for WorkItemList {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let visible: Vec<WorkItem> = self
            .items
            .iter()
            .filter(|item| match self.filter.as_ref() {
                "open" => item.state != State::Done,
                "done" => item.state == State::Done,
                _ => true,
            })
            .cloned()
            .collect();
        let this = cx.entity();
        let rows: Vec<gpui::AnyElement> = visible
            .iter()
            .enumerate()
            .map(|(i, item)| {
                let id = item.id;
                let on_select: Then<bool> = {
                    let this = this.clone();
                    Rc::new(move |on, _, cx| {
                        this.update(cx, |this, cx| {
                            if on {
                                this.selected.insert(id);
                            } else {
                                this.selected.remove(id);
                            }
                            cx.notify();
                        })
                    })
                };
                let on_state: Then<()> = {
                    let this = this.clone();
                    Rc::new(move |_, _, cx| {
                        this.update(cx, |this, cx| {
                            if let Some(item) = this.items.iter_mut().find(|item| item.id == id) {
                                item.state = item.state.next();
                            }
                            cx.notify();
                        })
                    })
                };
                let border = Theme::of(cx).colours.border;
                work_item_row(item, self.selected.contains(id), on_select, on_state, cx)
                    .when(i + 1 < visible.len(), |d| d.border_b_1().border_color(border))
                    .into_any_element()
            })
            .collect();
        let filter = SegmentedControl::new("filter", "Filter work items", self.filter.clone())
            .small()
            .segment(Segment::new("all", "All"))
            .segment(Segment::new("open", "Open"))
            .segment(Segment::new("done", "Done"))
            .on_change({
                let this = cx.entity();
                move |value, _, cx| {
                    let value = value.clone();
                    this.update(cx, |this, cx| {
                        this.filter = value;
                        cx.notify();
                    })
                }
            });
        let add =
            Button::new("new-item", "New item").size(ButtonSize::Small).icon(Icon::Plus).on_click(|_, window, cx| {
                toast(
                    Toast::new("New work item ready").text("Draft SP-420 opened in Yard operations.").tone(Tone::Info),
                    window,
                    cx,
                );
            });
        let counted = format!("{} items shown, {} selected", visible.len(), self.selected.len());
        let c = &Theme::of(cx).colours;
        let scroll =
            div().id("work").size_full().overflow_y_scroll().p(px(16.)).bg(c.background).text_color(c.foreground);
        scroll.child(
            Card::new()
                .title("Sprint 14 · Yard operations")
                .text(counted)
                .action(row(8.).child(filter).child(add))
                .flush()
                .child(col(0.).children(rows)),
        )
    }
}
