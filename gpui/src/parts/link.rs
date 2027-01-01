use super::base::{Then, pressable};
use crate::skin::ring;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, SharedString, Window, div, px};
use std::rc::Rc;

/// A link in text. It goes where you say: `href` opens it in the browser, `on_click` does what your app does.
#[derive(IntoElement)]
pub struct Link {
    id: ElementId,
    label: SharedString,
    quiet: bool,
    external: bool,
    then: Option<Then>,
}
impl Link {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), quiet: false, external: false, then: None }
    }
    /// An address of the web, opened in the browser of the system.
    pub fn href(mut self, url: impl Into<SharedString>) -> Self {
        let url = url.into();
        self.external = true;
        self.then = Some(Rc::new(move |_, cx| cx.open_url(&url)));
        self
    }
    pub fn on_click(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.then = Some(Rc::new(then));
        self
    }
    /// In the colour of the words round it, underlined only under the pointer.
    pub fn quiet(mut self) -> Self {
        self.quiet = true;
        self
    }
}
impl RenderOnce for Link {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let (button, ringed) = pressable(&self.id, self.label.clone(), false, self.then, window, cx);
        let ink = if self.quiet { c.foreground } else { c.link };
        button
            .relative()
            .flex_none()
            .gap(px(4.))
            .role(gpui::Role::Link)
            .text_color(ink)
            .child(
                div()
                    .when(!self.quiet, |d| d.underline().text_decoration_1())
                    .hover(|d| d.underline().text_decoration_2())
                    .id("words")
                    .child(self.label),
            )
            .when(self.external, |d| d.child(Icon::ExternalLink.size(t.metrics.fs_control).colour(ink)))
            .when(ringed, |d| d.child(ring(&t, px(2.), px(2.))))
    }
}
