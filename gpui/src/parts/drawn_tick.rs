use super::loader_base::Art;
use crate::draw::drawing;
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ElementId, Hsla, Pixels, Window, div, px};
use gpui_base::{Easing, Transition, transition};

/// A tick that is drawn from left to right when it comes on, and wiped away when it goes. It is only a picture: say what
/// it means in the words beside it. It takes the colour of the words round it.
#[derive(IntoElement)]
pub struct DrawnTick {
    id: ElementId,
    on: bool,
    size: Pixels,
    colour: Option<Hsla>,
}
impl DrawnTick {
    pub fn new(id: impl Into<ElementId>, on: bool) -> Self {
        Self { id: id.into(), on, size: px(20.), colour: None }
    }
    pub fn size(mut self, size: Pixels) -> Self {
        self.size = size;
        self
    }
    pub fn colour(mut self, colour: Hsla) -> Self {
        self.colour = Some(colour);
        self
    }
}
impl RenderOnce for DrawnTick {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (time, [a, b, c, d]) = if self.on {
            (t.shape.t_box, [0.65, 0., 0.35, 1.])
        } else {
            (t.shape.t_fast, [0., 0., 0.2, 1.])
        };
        let how = match Easing::cubic_bezier(a, b, c, d) {
            Ok(ease) => Transition::new(time).easing(ease),
            Err(_) => Transition::new(time),
        };
        let drawn = transition((self.id, "drawn"), if self.on { 1_f32 } else { 0. }, how, window, cx);
        let colour = self.colour;
        div().flex_none().size(self.size).child(
            drawing(move |pen| {
                if drawn <= 0.001 {
                    return;
                }
                let colour = colour.unwrap_or_else(|| pen.window.text_style().color);
                let mut art = Art::new(pen, [0., 0., 24., 24.], [colour; 3], 1.);
                art.clipped([0., 0., 24. * drawn, 24.], |art| {
                    // One line each side of the corner, so the corner is round and not a sharp point.
                    art.line(&[(4.5, 12.8), (9.4, 17.7)], false, 3.6, true, 0);
                    art.line(&[(9.4, 17.7), (19.8, 6.6)], false, 3.6, true, 0);
                });
            })
            .size_full(),
        )
    }
}
