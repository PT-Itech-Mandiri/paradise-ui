use crate::float::sheet;
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, Bounds, ElementId, FontWeight, Pixels, SharedString, Task, Window, anchored, deferred, div, point, px};
use gpui_base::{ElementExt as _, transition};
use std::time::Duration;

#[derive(Default)]
struct Peek {
    open: bool,
    over_link: bool,
    over_card: bool,
    at: Bounds<Pixels>,
    wait: Option<Task<()>>,
}
impl Peek {
    /// Opens or closes a little after the pointer came or went, so passing over does nothing.
    fn turn(&mut self, cx: &mut gpui::Context<Self>) {
        let want = self.over_link || self.over_card;
        if want == self.open {
            self.wait = None;
            return;
        }
        let after = Duration::from_millis(if want { 500 } else { 200 });
        self.wait = Some(cx.spawn(async move |this, cx| {
            cx.background_executor().timer(after).await;
            this.update(cx, |this, cx| {
                this.open = this.over_link || this.over_card;
                cx.notify();
            })
            .ok();
        }));
    }
}
/// What is behind a link, for those who rest the pointer on it. What you put in it stands on the card.
#[derive(IntoElement)]
pub struct PreviewCard {
    id: ElementId,
    label: SharedString,
    content: Vec<AnyElement>,
    then: Option<super::base::Then>,
}
impl PreviewCard {
    /// `label` is the link itself.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), content: vec![], then: None }
    }
    pub fn on_click(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.then = Some(std::rc::Rc::new(then));
        self
    }
}
impl ParentElement for PreviewCard {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.content.extend(more);
    }
}
impl RenderOnce for PreviewCard {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let peek = window.use_keyed_state((self.id.clone(), "peek"), cx, |_, _| Peek::default());
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let (open, at) = {
            let p = peek.read(cx);
            // The keys show it too: nothing is hidden from who has no pointer.
            (p.open || ringed, p.at)
        };
        let shown = transition((self.id.clone(), "shown"), if open { 1_f32 } else { 0. }, t.pop(), window, cx);
        let (over, card, measure) = (peek.clone(), peek.clone(), peek.clone());
        let then = self.then;
        let link = div()
            .id(self.id.clone())
            .role(gpui::Role::Link)
            .aria_label(self.label.clone())
            .track_focus(&focus.tab_stop(true))
            .relative()
            .flex_none()
            .cursor_pointer()
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(c.link)
            .underline()
            .text_decoration_1()
            .child(self.label)
            .when(ringed, |d| d.child(ring(&t, px(2.), px(2.))))
            .on_hover(move |is, _, cx| {
                over.update(cx, |p, cx| {
                    p.over_link = *is;
                    p.turn(cx)
                })
            })
            .when_some(then, |d, then| d.on_click(move |_, window, cx| then(window, cx)))
            .on_prepaint(move |b, _, cx| measure.update(cx, |p, _| p.at = b));
        let popup = (shown > 0.01).then(|| {
            deferred(
                anchored().position(point(at.left(), at.bottom() + px(8.))).snap_to_window_with_margin(px(8.)).child(
                    sheet(&t)
                        .id("preview")
                        .w(px(288.))
                        .p(px(16.))
                        .flex()
                        .flex_col()
                        .opacity(shown.clamp(0., 1.))
                        .children(self.content)
                        .on_hover(move |is, _, cx| {
                            card.update(cx, |p, cx| {
                                p.over_card = *is;
                                p.turn(cx)
                            })
                        }),
                ),
            )
            .with_priority(1)
        });
        div().flex().child(link).children(popup)
    }
}
