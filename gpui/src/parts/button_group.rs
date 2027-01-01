use crate::colour::mix;
use crate::{Button, IconButton, Theme};
use gpui::prelude::*;
use gpui::{App, BoxShadow, Corners, ElementId, Role, SharedString, Window, div, point, px};

/// Buttons that belong together, with one line between them. Give them the same variant, best `Outline` or `Secondary`.
#[derive(IntoElement)]
pub struct ButtonGroup {
    id: ElementId,
    label: SharedString,
    buttons: Vec<Button>,
    upright: bool,
}
impl ButtonGroup {
    /// `label` says what the buttons are about. It is read aloud and not shown.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), buttons: vec![], upright: false }
    }
    pub fn button(mut self, button: Button) -> Self {
        self.buttons.push(button);
        self
    }
    pub fn icon_button(self, button: IconButton) -> Self {
        self.button(button.into_button())
    }
    /// From top to bottom.
    pub fn upright(mut self) -> Self {
        self.upright = true;
        self
    }
}
impl RenderOnce for ButtonGroup {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let s = &t.shape;
        let (count, upright) = (self.buttons.len(), self.upright);
        // The group stands off the page as one cap does.
        let mut shadows = vec![];
        if s.wall > px(0.) {
            shadows.push(BoxShadow {
                color: mix(s.raise, gpui::black(), 0.28),
                offset: point(px(0.), s.wall),
                blur_radius: px(0.),
                spread_radius: px(0.),
                inset: false,
            });
        }
        shadows.extend(s.sh_control.iter().filter(|one| !one.inset).cloned());
        let buttons = self.buttons.into_iter().enumerate().map(|(i, button)| {
            let (first, last) = (i == 0, i + 1 == count);
            let corners = Corners {
                top_left: !first,
                top_right: if upright { !first } else { !last },
                bottom_right: !last,
                bottom_left: if upright { !last } else { !first },
            };
            let one = div().flex().flex_col().child(button.joined(corners));
            if first {
                one
            } else if upright {
                one.mt(-s.bw_control)
            } else {
                one.ml(-s.bw_control)
            }
        });
        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label)
            .flex()
            .flex_none()
            .rounded(s.r_control)
            .shadow(shadows)
            .when(upright, |d| d.flex_col())
            .children(buttons)
    }
}
