//! What several parts are made of.
use crate::Theme;
use crate::skin::{Skin as _, focus_of, inside};
use gpui::prelude::*;
use gpui::{App, Div, ElementId, FontFeatures, Hsla, Pixels, SharedString, Stateful, Window, div, px};
use gpui_base::{ElementExt as _, transition};
use std::rc::Rc;
use std::sync::Arc;

/// What a part calls when something was done with it.
pub(super) type Then = Rc<dyn Fn(&mut Window, &mut App)>;
/// What a part calls with the value it should have now.
pub(super) type Give<T> = Rc<dyn Fn(&T, &mut Window, &mut App)>;

/// A bare control that the keys reach and that a press or Enter works: the ground and the words are yours. Says whether its
/// ring shows.
pub(super) fn pressable(
    id: &ElementId,
    label: impl Into<SharedString>,
    disabled: bool,
    then: Option<Then>,
    window: &mut Window,
    cx: &mut App,
) -> (gpui_base::Button, bool) {
    let (focus, ringed) = focus_of(id, window, cx);
    let one = gpui_base::Button::new(id.clone())
        .track_focus(&focus)
        .accessibility_label(label.into())
        .disabled(disabled)
        .flex()
        .items_center()
        .map(|d| if disabled { d.cursor_not_allowed() } else { d.cursor_pointer() })
        .when_some(then, |d, then| d.on_click(move |_, window, cx| then(window, cx)));
    (one, ringed)
}
/// A ring inside its parent, for what is cut off at its edge.
pub(super) fn ring_inside(t: &Theme, corner: Pixels) -> Div {
    div().absolute().inset_0().border_2().border_color(t.colours.ring).rounded(corner)
}
/// Figures that are all as wide, so numbers stand under each other and do not shake.
pub(super) fn figures<E: Styled>(mut one: E) -> E {
    one.style().text.font_features = Some(FontFeatures(Arc::new(vec![("tnum".into(), 1)])));
    one
}
/// The letters of a title.
pub(super) fn heading(t: &Theme, words: impl Into<SharedString>) -> Div {
    div().font_family(t.fonts.heading.clone()).font_weight(gpui::FontWeight(t.shape.w_title)).child(words.into())
}
/// The box of something to type in, without what stands in it.
pub(super) fn field(t: &Theme, line: Hsla, ground: Hsla) -> Div {
    let (m, s) = (&t.metrics, &t.shape);
    div()
        .relative()
        .flex()
        .items_center()
        .w_full()
        .min_w_0()
        .h(m.h_md)
        .rounded(s.r_field)
        .lines(&s.bw_field, line)
        .bg(ground)
        .shadow(inside(&s.sh_field, s.bw_field.top))
        .text_size(m.fs_control)
        .line_height(m.fs_control * 1.43)
        .text_color(t.colours.foreground)
}
#[derive(Default)]
struct Height(Pixels);
/// Room that opens and closes with what is in it, so what is under it glides along. Nothing at all while it is closed.
/// `content` is only made when it is needed.
pub(super) fn room<E: IntoElement>(
    id: &ElementId,
    open: bool,
    t: &Theme,
    window: &mut Window,
    cx: &mut App,
    content: impl FnOnce(&mut Window, &mut App) -> E,
) -> Option<Stateful<Div>> {
    let high = window.use_keyed_state((id.clone(), "high"), cx, |_, _| Height::default());
    let now = high.read(cx).0;
    let how = if open { t.glide() } else { t.out() };
    let at = transition((id.clone(), "room"), if open { 1_f32 } else { 0. }, how, window, cx);
    if !open && at <= 0.001 {
        return None;
    }
    let inner = div().flex().flex_col().flex_none().w_full().child(content(window, cx)).on_prepaint(move |b, window, cx| {
        let moved = high.update(cx, |h, _| std::mem::replace(&mut h.0, b.size.height) != b.size.height);
        if moved {
            let high = high.clone();
            window.on_next_frame(move |_, cx| high.update(cx, |_, cx| cx.notify()));
        }
    });
    let one = div().id((id.clone(), "panel")).flex().flex_col().w_full();
    Some(if at >= 0.999 {
        one.child(inner)
    } else {
        // Before the first drawing nobody knows how high it is.
        one.overflow_hidden().h(now.max(px(0.)) * at.clamp(0., 1.)).child(inner)
    })
}
