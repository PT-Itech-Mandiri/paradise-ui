use crate::Theme;
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Empty, MouseButton, Pixels, Role, ScrollHandle, SharedString, Window, div, point, px};

/// What is higher than its room scrolls in it, with a thin bar that shows under the pointer. Give it a height, or room to grow
/// in.
#[derive(IntoElement)]
pub struct ScrollArea {
    id: ElementId,
    label: Option<SharedString>,
    content: Vec<AnyElement>,
}
impl ScrollArea {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), label: None, content: vec![] }
    }
    /// What a screen reader calls it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
}
impl ParentElement for ScrollArea {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.content.extend(more);
    }
}
#[derive(Clone)]
struct Held(ElementId);
/// Where the thumb starts and how long it is, on a track of `room`, and nothing when all of it is in sight.
fn thumb(room: Pixels, more: Pixels, gone: Pixels) -> Option<(Pixels, Pixels)> {
    if more <= px(0.5) || room <= px(0.) {
        return None;
    }
    let long = (room * (room / (room + more))).max(px(24.)).min(room);
    Some(((room - long) * (gone / more).clamp(0., 1.), long))
}
impl RenderOnce for ScrollArea {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let scroll = window.use_keyed_state((self.id.clone(), "scroll"), cx, |_, _| ScrollHandle::new()).read(cx).clone();
        // The sizes are those of the drawing before, so a first drawing asks for one more.
        let seen = window.use_keyed_state((self.id.clone(), "seen"), cx, |_, _| (px(0.), px(0.)));
        let now = (scroll.bounds().size.height, scroll.max_offset().y);
        {
            let (scroll, seen) = (scroll.clone(), seen.clone());
            window.on_next_frame(move |_, cx| {
                let now = (scroll.bounds().size.height, scroll.max_offset().y);
                if *seen.read(cx) != now {
                    seen.update(cx, |s, cx| {
                        *s = now;
                        cx.notify();
                    })
                }
            });
        }
        let bar = thumb(now.0 - px(4.), now.1, -scroll.offset().y);
        let view = window.current_view();
        let key = self.id.clone();
        let drag = {
            let scroll = scroll.clone();
            let key = self.id.clone();
            move |e: &gpui::DragMoveEvent<Held>, _: &mut Window, cx: &mut App| {
                if e.drag(cx).0 != key {
                    return;
                }
                let share = ((e.event.position.y - e.bounds.top()) / e.bounds.size.height).clamp(0., 1.);
                scroll.set_offset(point(scroll.offset().x, -scroll.max_offset().y * share));
                cx.notify(view);
            }
        };
        let ink = t.colours.input;
        div()
            .id(self.id.clone())
            .group("scroll-area")
            .relative()
            .flex()
            .flex_col()
            .size_full()
            .min_h_0()
            .overflow_hidden()
            .child(
                div()
                    .id("view")
                    .when_some(self.label, |d, label| d.role(Role::Region).aria_label(label))
                    .flex_1()
                    .min_h_0()
                    .overflow_y_scroll()
                    .track_scroll(&scroll)
                    .on_scroll(move |_, _, cx| cx.notify(view))
                    .children(self.content),
            )
            .children(bar.map(|(top, long)| {
                div()
                    .id("bar")
                    .absolute()
                    .top(px(2.))
                    .bottom(px(2.))
                    .right(px(0.))
                    .w(px(10.))
                    .px(px(2.))
                    .opacity(0.)
                    .group_hover("scroll-area", |d| d.opacity(1.))
                    .child(div().absolute().top(top).h(long).left(px(2.)).w(px(6.)).rounded(t.shape.r_bar).bg(ink))
                    .on_mouse_down(MouseButton::Left, |_, window, _| window.prevent_default())
                    .on_drag(Held(key), |_, _, _, cx| cx.new(|_| Empty))
                    .on_drag_move::<Held>(drag)
            }))
    }
}
#[cfg(test)]
mod tests {
    use super::thumb;
    use gpui::px;
    #[test]
    fn the_thumb_says_how_much_is_in_sight() {
        assert_eq!(thumb(px(100.), px(0.), px(0.)), None);
        assert_eq!(thumb(px(100.), px(100.), px(50.)), Some((px(25.), px(50.))));
        assert_eq!(thumb(px(100.), px(10_000.), px(10_000.)), Some((px(76.), px(24.))));
    }
}
