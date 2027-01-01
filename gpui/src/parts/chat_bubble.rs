use super::base::figures;
use crate::{Avatar, AvatarSize, Icon, Theme};
use gpui::prelude::*;
use gpui::{Animation, AnimationExt, AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::time::Duration;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Delivery {
    Sent,
    Read,
}
/// One message. Mine is on the right in the lead colour. The first of a run of the same person shows who.
#[derive(IntoElement)]
pub struct ChatBubble {
    name: SharedString,
    time: SharedString,
    mine: bool,
    follows: bool,
    state: Option<Delivery>,
    children: Vec<AnyElement>,
}
impl ChatBubble {
    pub fn new(name: impl Into<SharedString>, time: impl Into<SharedString>) -> Self {
        Self { name: name.into(), time: time.into(), mine: false, follows: false, state: None, children: vec![] }
    }
    pub fn mine(mut self) -> Self {
        self.mine = true;
        self
    }
    /// Not the first of a run: no face, no name, and closer to the one above.
    pub fn follows(mut self) -> Self {
        self.follows = true;
        self
    }
    pub fn state(mut self, state: Delivery) -> Self {
        self.state = Some(state);
        self
    }
}
impl ParentElement for ChatBubble {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(more);
    }
}
impl RenderOnce for ChatBubble {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let (mine, first) = (self.mine, !self.follows);
        let face = (!mine).then(|| {
            if first {
                div().flex_none().self_start().child(Avatar::new(self.name.clone()).size(AvatarSize::Small))
            } else {
                div().flex_none().w(px(28.))
            }
        });
        let round = (s.r_control * 1.35).min(px(18.));
        let bubble = div()
            .max_w_full()
            .px(px(14.))
            .py(px(8.))
            .rounded(round)
            .border(s.bw_control)
            .border_color(s.fill_line)
            .map(|d| {
                if mine { d.bg(c.primary).text_color(c.primary_foreground) } else { d.bg(c.muted).text_color(c.foreground) }
            })
            .when(first, |d| if mine { d.rounded_tr(px(3.)) } else { d.rounded_tl(px(3.)) })
            .line_height(m.fs_control * 1.625)
            .children(self.children);
        let ticks = self.state.map(|state| {
            let (icon, ink) = match state {
                Delivery::Sent => (Icon::Check, c.muted_foreground),
                Delivery::Read => (Icon::Checks, c.info),
            };
            icon.size(px(14.)).colour(ink)
        });
        let said = match self.state {
            Some(Delivery::Sent) => ", sent",
            Some(Delivery::Read) => ", read",
            None => "",
        };
        let label = format!("{}, {}{said}", self.name, self.time);
        let body = div()
            .flex()
            .flex_col()
            .min_w_0()
            .map(|d| if mine { d.items_end() } else { d.items_start() })
            .when(first && !mine, |d| {
                d.child(
                    div()
                        .mb(px(4.))
                        .text_size(m.fs_small)
                        .font_weight(FontWeight::SEMIBOLD)
                        .text_color(c.muted_foreground)
                        .child(self.name),
                )
            })
            .child(bubble)
            .child(
                figures(div())
                    .flex()
                    .items_center()
                    .gap(px(4.))
                    .mt(px(2.))
                    .text_size(px(11.))
                    .text_color(c.muted_foreground)
                    .child(self.time)
                    .children(ticks),
            );
        div()
            .flex()
            .w_full()
            .when(mine, |d| d.justify_end())
            .map(|d| if first { d.mt(px(12.)) } else { d.mt(px(4.)) })
            .child(
                div()
                    .id(ElementId::Name(label.clone().into()))
                    .role(Role::Group)
                    .aria_label(SharedString::from(label))
                    .flex()
                    .items_end()
                    .gap(px(10.))
                    .max_w(px(576.))
                    .min_w_0()
                    .text_size(m.fs_control)
                    .map(|mut d| {
                        d.style().max_size.width = Some(gpui::relative(0.86).into());
                        d
                    })
                    .children(face)
                    .child(body),
            )
    }
}
/// Someone is writing.
#[derive(IntoElement)]
pub struct ChatTyping {
    name: SharedString,
}
impl ChatTyping {
    pub fn new(name: impl Into<SharedString>) -> Self {
        Self { name: name.into() }
    }
}
impl RenderOnce for ChatTyping {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let still = cx.reduce_motion();
        let ink = c.muted_foreground;
        let dots = (0..3).map(|i| {
            let dot = div().size(px(6.)).rounded_full().bg(ink);
            if still {
                return dot.into_any_element();
            }
            dot.with_animation(("dot", i as usize), Animation::new(Duration::from_secs(2)).repeat(), move |dot, at| {
                dot.opacity(0.75 + 0.25 * ((at - i as f32 * 0.08) * std::f32::consts::TAU).cos())
            })
            .into_any_element()
        });
        let label = format!("{} is writing", self.name);
        div()
            .id(ElementId::Name(label.clone().into()))
            .role(Role::Status)
            .aria_label(SharedString::from(label))
            .flex()
            .items_center()
            .gap(px(10.))
            .mt(px(12.))
            .child(Avatar::new(self.name).size(AvatarSize::Small))
            .child(div().flex().items_center().gap(px(4.)).h(px(32.)).px(px(12.)).rounded(t.shape.r_control).bg(c.muted).children(dots))
    }
}
