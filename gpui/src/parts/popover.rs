use crate::Theme;
use crate::float::{Open, Place, float, sheet};
use crate::parts::button::Opens;
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Pixels, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// Closes the popover it is given to: `move |_, window, cx| close(window, cx)`.
pub type Close = Rc<dyn Fn(&mut Window, &mut App)>;
type Content = Box<dyn FnOnce(Close, &mut Window, &mut App) -> AnyElement>;

/// Something small beside what opened it, such as a filter. Escape, a press elsewhere or going on with Tab closes it.
#[derive(IntoElement)]
pub struct Popover<T: Opens + 'static> {
    id: ElementId,
    trigger: T,
    title: Option<SharedString>,
    text: Option<SharedString>,
    place: Place,
    width: Pixels,
    content: Option<Content>,
}
impl<T: Opens + 'static> Popover<T> {
    /// `trigger` is the button that opens it: `Popover::new("filter", Button::new("filter-button", "Filter"))`.
    pub fn new(id: impl Into<ElementId>, trigger: T) -> Self {
        Self {
            id: id.into(),
            trigger,
            title: None,
            text: None,
            place: Place::Below,
            width: px(288.),
            content: None,
        }
    }
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
    /// A quiet line under the title.
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    pub fn place(mut self, place: Place) -> Self {
        self.place = place;
        self
    }
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = width;
        self
    }
    /// What stands in it. It is only made while the popover is open, and is given a way to close it.
    pub fn content<E: IntoElement>(mut self, content: impl FnOnce(Close, &mut Window, &mut App) -> E + 'static) -> Self {
        self.content = Some(Box::new(move |close, window, cx| content(close, window, cx).into_any_element()));
        self
    }
}
impl<T: Opens + 'static> RenderOnce for Popover<T> {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let state = Open::of(&self.id, window, cx);
        let open = state.read(cx).open;
        let trigger = {
            let state = state.clone();
            self.trigger.open(open).then(move |window, cx| state.update(cx, |s, cx| s.toggle(window, cx)))
        };
        let close: Close = {
            let state = state.clone();
            Rc::new(move |window, cx| state.update(cx, |s, cx| s.hide(window, cx)))
        };
        let (title, text, content, width) = (self.title, self.text, self.content, self.width);
        let look = t.clone();
        float(self.id, &state, trigger, self.place, px(8.), &t, window, cx, move |window, cx| {
            let t = look;
            let body = content.map(|make| make(close, window, cx));
            sheet(&t)
                .id("popover")
                .role(Role::Dialog)
                .when_some(title.clone(), |d, title| d.aria_label(title))
                .w(width)
                .p(px(16.))
                .children(title.map(|title| {
                    div()
                        .mb(px(4.))
                        .font_family(t.fonts.heading.clone())
                        .font_weight(FontWeight(t.shape.w_title))
                        .child(title)
                }))
                .children(text.map(|text| div().text_color(t.colours.muted_foreground).child(text)))
                .children(body)
                .into_any_element()
        })
    }
}
