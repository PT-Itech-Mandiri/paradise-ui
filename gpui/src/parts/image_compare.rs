use super::base::Give;
use crate::skin::{focus_of, ring};
use crate::{Badge, Icon, Theme};
use gpui::prelude::*;
use gpui::{
    App, Bounds, ElementId, Empty, ImageSource, MouseButton, ObjectFit, Pixels, Role, SharedString, Window, div, img, px,
    relative,
};
use gpui_base::ElementExt as _;
use std::rc::Rc;

#[derive(Default)]
struct At {
    at: Option<f32>,
    room: Bounds<Pixels>,
}
#[derive(Clone)]
struct Pulled(ElementId);
/// Two pictures of the same size, one over the other, and a line between them that is moved by hand or with the arrow keys.
#[derive(IntoElement)]
pub struct ImageCompare {
    id: ElementId,
    before: ImageSource,
    after: ImageSource,
    words: (Option<SharedString>, Option<SharedString>),
    label: SharedString,
    start: f32,
    on_change: Option<Give<f32>>,
}
impl ImageCompare {
    pub fn new(id: impl Into<ElementId>, before: impl Into<ImageSource>, after: impl Into<ImageSource>) -> Self {
        Self {
            id: id.into(),
            before: before.into(),
            after: after.into(),
            words: (None, None),
            label: "Compare the two pictures".into(),
            start: 50.,
            on_change: None,
        }
    }
    /// A word in the corner of each picture.
    pub fn words(mut self, before: impl Into<SharedString>, after: impl Into<SharedString>) -> Self {
        self.words = (Some(before.into()), Some(after.into()));
        self
    }
    /// Says what the two are.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
    /// How much of the first one shows at the start, from 0 to 100.
    pub fn start(mut self, at: f32) -> Self {
        self.start = at.clamp(0., 100.);
        self
    }
    pub fn on_change(mut self, then: impl Fn(&f32, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for ImageCompare {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, s) = (&t.colours, &t.shape);
        let state = window.use_keyed_state((self.id.clone(), "at"), cx, |_, _| At::default());
        let (at, room) = {
            let now = state.read(cx);
            (now.at.unwrap_or(self.start), now.room)
        };
        let set: Rc<dyn Fn(f32, &mut Window, &mut App)> = {
            let (state, then) = (state.clone(), self.on_change);
            Rc::new(move |to, window, cx| {
                let to = to.clamp(0., 100.);
                state.update(cx, |s, cx| {
                    s.at = Some(to);
                    cx.notify();
                });
                if let Some(then) = &then {
                    then(&to, window, cx)
                }
            })
        };
        let from = {
            let (state, set) = (state.clone(), set.clone());
            Rc::new(move |x: Pixels, window: &mut Window, cx: &mut App| {
                let room = state.read(cx).room;
                if room.size.width > px(0.) {
                    set((x - room.left()) / room.size.width * 100., window, cx)
                }
            })
        };
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let (press, drag, key) = (from.clone(), from, self.id.clone());
        let (press_focus, keys) = (focus.clone(), set);
        let picture = |source: ImageSource| img(source).object_fit(ObjectFit::Cover).rounded(s.r_box);
        // The first picture keeps its size while less and less of its room is shown.
        let first = div().absolute().top_0().bottom_0().left_0().w(relative(at / 100.)).overflow_hidden().child(
            picture(self.before).absolute().top_0().left_0().w(room.size.width).h(room.size.height),
        );
        let (left, right) = self.words;
        let corner = |words: SharedString| div().absolute().top(px(8.)).child(Badge::new(words));
        let knob = div()
            .absolute()
            .top_0()
            .bottom_0()
            .left(relative(at / 100.))
            .w(px(44.))
            .ml(px(-22.))
            .flex()
            .items_center()
            .justify_center()
            .child(div().absolute().top_0().bottom_0().left(px(21.)).w(px(2.)).bg(c.primary))
            .child(
                div()
                    .relative()
                    .flex()
                    .items_center()
                    .justify_center()
                    .size(px(36.))
                    .rounded_full()
                    .border_1()
                    .border_color(c.edge)
                    .bg(c.popover)
                    .shadow(s.sh_control.clone())
                    .child(Icon::ArrowsHorizontal.size(px(18.)).colour(c.popover_foreground))
                    .when(ringed, |d| d.child(ring(&t, px(18.), px(2.)))),
            );
        div()
            .id(self.id)
            .role(Role::Slider)
            .aria_label(SharedString::from(format!("{}: {}% of the first picture", self.label, at.round())))
            .track_focus(&focus.tab_stop(true))
            .relative()
            .w_full()
            .min_w_0()
            .map(|mut d| {
                d.style().aspect_ratio = Some(16. / 9.);
                d
            })
            .rounded(s.r_box)
            .border_1()
            .border_color(c.edge)
            .bg(c.muted)
            .cursor_col_resize()
            // Out of the flow, or a picture of another shape would make itself room below.
            .child(picture(self.after).absolute().top_0().left_0().size_full())
            .child(first)
            .children(left.map(|w| corner(w).left(px(8.))))
            .children(right.map(|w| corner(w).right(px(8.))))
            .child(knob)
            .on_prepaint(move |b, window, cx| {
                let moved = state.update(cx, |s, _| std::mem::replace(&mut s.room, b) != b);
                if moved {
                    let state = state.clone();
                    window.on_next_frame(move |_, cx| state.update(cx, |_, cx| cx.notify()));
                }
            })
            .on_mouse_down(MouseButton::Left, move |e, window, cx| {
                window.prevent_default();
                press_focus.focus(window, cx);
                press(e.position.x, window, cx)
            })
            .on_drag(Pulled(key.clone()), |_, _, _, cx| cx.new(|_| Empty))
            .on_drag_move::<Pulled>(move |e, window, cx| {
                if e.drag(cx).0 == key {
                    drag(e.event.position.x, window, cx)
                }
            })
            .on_key_down(move |e, window, cx| {
                let step = if e.keystroke.modifiers.shift { 10. } else { 1. };
                let to = match e.keystroke.key.as_str() {
                    "left" | "down" => at - step,
                    "right" | "up" => at + step,
                    "pagedown" => at - 10.,
                    "pageup" => at + 10.,
                    "home" => 0.,
                    "end" => 100.,
                    _ => return,
                };
                cx.stop_propagation();
                keys(to, window, cx)
            })
    }
}
