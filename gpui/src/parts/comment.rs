use crate::{Avatar, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px};

/// A remark under a piece of work. Replies go inside it.
#[derive(IntoElement)]
pub struct Comment {
    name: SharedString,
    time: SharedString,
    job: Option<SharedString>,
    children: Vec<AnyElement>,
    actions: Vec<AnyElement>,
    replies: Vec<Comment>,
}
impl Comment {
    pub fn new(name: impl Into<SharedString>, time: impl Into<SharedString>) -> Self {
        Self { name: name.into(), time: time.into(), job: None, children: vec![], actions: vec![], replies: vec![] }
    }
    /// What the writer does, before the time.
    pub fn role(mut self, role: impl Into<SharedString>) -> Self {
        self.job = Some(role.into());
        self
    }
    /// A small button under the words.
    pub fn action(mut self, one: impl IntoElement) -> Self {
        self.actions.push(one.into_any_element());
        self
    }
    pub fn reply(mut self, reply: Comment) -> Self {
        self.replies.push(reply);
        self
    }
}
impl ParentElement for Comment {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(more);
    }
}
impl RenderOnce for Comment {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let under = match &self.job {
            Some(job) => format!("{job} · {}", self.time),
            None => self.time.to_string(),
        };
        let label = format!("Comment by {}", self.name);
        let head = div()
            .flex()
            .flex_wrap()
            .items_baseline()
            .gap_x(px(8.))
            .child(div().font_weight(FontWeight::SEMIBOLD).child(self.name.clone()))
            .child(div().text_size(m.fs_small).text_color(c.muted_foreground).child(under));
        let body = div()
            .flex()
            .flex_col()
            .flex_1()
            .min_w_0()
            .child(head)
            .child(div().mt(px(2.)).line_height(m.fs_control * 1.625).children(self.children))
            .when(!self.actions.is_empty(), |d| {
                d.child(div().flex().flex_wrap().gap(px(4.)).mt(px(4.)).ml(px(-8.)).children(self.actions))
            })
            .when(!self.replies.is_empty(), |d| {
                d.child(
                    div()
                        .flex()
                        .flex_col()
                        .gap(px(16.))
                        .mt(px(12.))
                        .pl(px(16.))
                        .border_l_2()
                        .border_color(c.border)
                        .children(self.replies),
                )
            });
        div()
            .id(ElementId::Name(format!("{label}, {}", self.time).into()))
            .role(Role::Article)
            .aria_label(SharedString::from(label))
            .flex()
            .items_start()
            .gap(px(12.))
            .w_full()
            .text_size(m.fs_control)
            .child(Avatar::new(self.name))
            .child(body)
    }
}
