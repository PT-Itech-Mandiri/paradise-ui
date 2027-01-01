use super::base::{Then, pressable};
use crate::skin::ring;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// Where this page is. The last one is the page itself.
#[derive(IntoElement)]
pub struct Breadcrumb {
    id: ElementId,
    steps: Vec<(SharedString, Option<Then>)>,
}
impl Breadcrumb {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), steps: vec![] }
    }
    /// A page above this one, and what goes there.
    pub fn link(mut self, label: impl Into<SharedString>, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.steps.push((label.into(), Some(Rc::new(then))));
        self
    }
    /// The page itself, last.
    pub fn page(mut self, label: impl Into<SharedString>) -> Self {
        self.steps.push((label.into(), None));
        self
    }
}
impl RenderOnce for Breadcrumb {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let steps: Vec<_> = self
            .steps
            .into_iter()
            .enumerate()
            .map(|(i, (label, then))| {
                let short = label.chars().count() < 15;
                let mark = (i > 0).then(|| Icon::ChevronRight.size(px(14.)).colour(c.muted_foreground.opacity(0.6)));
                let word = match then {
                    None => div()
                        .id(("here", i))
                        .aria_label(label.clone())
                        .min_w_0()
                        .truncate()
                        .font_weight(FontWeight::SEMIBOLD)
                        .text_color(c.foreground)
                        .child(label)
                        .into_any_element(),
                    Some(then) => {
                        let id: ElementId = (self.id.clone(), label.clone()).into();
                        let (button, ringed) = pressable(&id, label.clone(), false, Some(then), window, cx);
                        let over = c.foreground;
                        button
                            .relative()
                            .min_w_0()
                            .hover(move |d| d.text_color(over).underline())
                            .child(div().truncate().child(label))
                            .when(ringed, |d| d.child(ring(&t, px(2.), px(2.))))
                            .into_any_element()
                    }
                };
                // A short one stays whole, the long ones give way.
                let one = div().flex().items_center().gap(px(6.)).min_w_0().children(mark).child(word);
                if short { one.flex_none() } else { one }
            })
            .collect();
        div()
            .id(self.id)
            .role(Role::Navigation)
            .aria_label("Breadcrumb")
            .flex()
            .items_center()
            .gap(px(6.))
            .min_w_0()
            .text_size(m.fs_small)
            .line_height(m.fs_small * 1.5)
            .text_color(c.muted_foreground)
            .children(steps)
    }
}
