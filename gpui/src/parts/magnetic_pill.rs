use super::key_paint::{CapTone, Press, tick};
use crate::Theme;
use crate::colour::shadow;
use crate::motion::spring;
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, Bounds, ElementId, FontWeight, MouseMoveEvent, Pixels, Point, SharedString, Window, black, div, px, relative};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// How far in a chosen one stays, of all its depth.
const LATCHED: f32 = 0.55;
const DEPTH: f32 = 5.;

#[derive(Default)]
struct Lean {
    at: Bounds<Pixels>,
    to: Point<f32>,
}

/// A push-push pill. The first press catches it half way in and draws a tick in its socket, the next one lets it out. It
/// leans to the mouse a little before that. Its width never changes.
#[derive(IntoElement)]
pub struct MagneticPill {
    id: ElementId,
    label: SharedString,
    tone: CapTone,
    selected: bool,
    small: bool,
    disabled: bool,
    on_click: Option<super::base::Then>,
}
impl MagneticPill {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), tone: CapTone::Navy, selected: false, small: false, disabled: false, on_click: None }
    }
    /// The paint it has while it is chosen.
    pub fn tone(mut self, tone: CapTone) -> Self {
        self.tone = tone;
        self
    }
    pub fn selected(mut self, selected: bool) -> Self {
        self.selected = selected;
        self
    }
    pub fn small(mut self) -> Self {
        self.small = true;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_click(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_click = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for MagneticPill {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let lean = window.use_keyed_state((self.id.clone(), "lean"), cx, |_, _| Lean::default());
        let to = if cx.reduce_motion() { Point::default() } else { lean.read(cx).to };
        let x = spring((self.id.clone(), "x"), to.x, 520., 0.05, window, cx);
        let y = spring((self.id.clone(), "y"), to.y, 520., 0.05, window, cx);
        let press = Press::of(&self.id, window, cx);
        let at = press.at(&self.id, if self.selected { LATCHED } else { 0. }, window, cx);
        let paint = (if self.selected { self.tone } else { CapTone::Cream }).paint(&t);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let (high, right, left, letters, socket) =
            if self.small { (32., 14., 8., 12., 18.) } else { (40., 18., 10., 14., 22.) };
        let live = !self.disabled;

        let mark = div()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .size(px(socket))
            .rounded_full()
            .bg(paint.wall)
            .shadow(vec![shadow(0., 1.5, 2., 0., black().opacity(0.3), true)])
            .child(tick(self.id.clone(), self.selected, socket - 5., paint.on, &t, window, cx));
        let face = div()
            .relative()
            .left(px(x))
            .top(px(DEPTH * at + y))
            .flex()
            .items_center()
            .justify_center()
            .gap(px(8.))
            .h(px(high))
            .pl(px(left))
            .pr(px(right))
            .rounded_full()
            .bg(paint.cap)
            .shadow(vec![shadow(0., 1., 0., 0., paint.rim, true), shadow(0., -1., 0., 0., paint.dim, true)])
            .child(mark)
            .child(div().whitespace_nowrap().child(self.label.clone()));
        let side = div()
            .absolute()
            .left_0()
            .right_0()
            .top(relative(0.25))
            .bottom_0()
            .rounded_full()
            .bg(paint.wall)
            .shadow(vec![shadow(0., 3., 5., 0., black().opacity(0.2), false)]);
        let (moved, measure, away) = (lean.clone(), lean.clone(), lean);
        let button = gpui_base::Button::new(self.id.clone())
            .track_focus(&focus)
            .accessibility_label(self.label.clone())
            .disabled(self.disabled)
            .aria_toggled(if self.selected { gpui::Toggled::True } else { gpui::Toggled::False })
            .when_some(self.on_click.filter(|_| live), |d, then| d.on_click(move |_, window, cx| then(window, cx)))
            .relative()
            .flex()
            .flex_col()
            .flex_none()
            .pb(px(DEPTH))
            .rounded_full()
            .text_size(px(letters))
            .line_height(px(letters * 1.4))
            .font_weight(FontWeight::BOLD)
            .text_color(paint.on)
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .when(live, |d| {
                d.cursor_pointer().on_mouse_move(move |e: &MouseMoveEvent, _, cx| {
                    moved.update(cx, |l, cx| {
                        if l.at.size.width > px(0.) {
                            l.to = Point::new(
                                (f32::from(e.position.x - l.at.left()) / f32::from(l.at.size.width) - 0.5) * 6.,
                                (f32::from(e.position.y - l.at.top()) / f32::from(l.at.size.height) - 0.5) * 3.,
                            );
                            cx.notify();
                        }
                    })
                })
            })
            .child(div().absolute().inset_0().on_prepaint(move |b, _, cx| measure.update(cx, |l, _| l.at = b)))
            .child(side)
            .child(face)
            .when(ringed, |d| d.child(ring(&t, px(999.), px(3.))));
        // The press listens to the pointer leaving, and so does the lean.
        div()
            .id((self.id.clone(), "around"))
            .flex_none()
            .on_hover(move |over, _, cx| {
                if !over {
                    away.update(cx, |l, cx| (l.to, _) = (Point::default(), cx.notify()))
                }
            })
            .child(press.wire(button, live))
    }
}
