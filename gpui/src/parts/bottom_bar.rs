use super::base::{Then, pressable};
use crate::skin::ring;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use gpui_base::{ElementExt as _, transition};
use std::rc::Rc;

/// One place of a [`BottomBar`].
pub struct BottomBarItem {
    label: SharedString,
    icon: Icon,
    active: bool,
    badge: usize,
    then: Then,
}
impl BottomBarItem {
    pub fn new(label: impl Into<SharedString>, icon: Icon, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        Self { label: label.into(), icon, active: false, badge: 0, then: Rc::new(then) }
    }
    pub fn active(mut self, active: bool) -> Self {
        self.active = active;
        self
    }
    /// A number waiting there. Nothing at 0.
    pub fn badge(mut self, badge: usize) -> Self {
        self.badge = badge;
        self
    }
}
/// The places of an app at the foot of a narrow window, three to five of them. Put it at the end of a column.
#[derive(IntoElement)]
pub struct BottomBar {
    id: ElementId,
    items: Vec<BottomBarItem>,
}
impl BottomBar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self { id: id.into(), items: vec![] }
    }
    pub fn item(mut self, item: BottomBarItem) -> Self {
        self.items.push(item);
        self
    }
}
impl RenderOnce for BottomBar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let corner = s.r_control.min(px(12.));
        let wide = window.use_keyed_state((self.id.clone(), "wide"), cx, |_, _| px(0.));
        let count = self.items.len().max(1);
        let each = (*wide.read(cx) - px(12.) - px(4.) * (count - 1) as f32) / count as f32;
        let at = self.items.iter().position(|i| i.active);
        let mark = at.filter(|_| each > px(0.)).map(|i| {
            let left = transition((self.id.clone(), "mark"), px(6.) + (each + px(4.)) * i as f32, t.mark(), window, cx);
            div().absolute().top(px(6.)).bottom(px(6.)).left(left).w(each).rounded(corner).bg(c.sidebar_primary)
        });
        let id = self.id.clone();
        let items: Vec<_> = self
            .items
            .into_iter()
            .map(|item| {
                let key: ElementId = (id.clone(), item.label.clone()).into();
                let label = match item.badge {
                    0 => item.label.clone(),
                    n => format!("{}, {n} new", item.label).into(),
                };
                let (button, ringed) = pressable(&key, label, false, Some(item.then), window, cx);
                let ink = if item.active { c.sidebar_primary_foreground } else { c.sidebar_foreground };
                let (over, over_ink) = (c.sidebar_accent, c.sidebar_accent_foreground);
                let badge = (item.badge > 0).then(|| {
                    div()
                        .absolute()
                        .top(px(-8.))
                        .left(px(14.))
                        .h(px(16.))
                        .min_w(px(16.))
                        .px(px(4.))
                        .flex()
                        .items_center()
                        .justify_center()
                        .rounded_full()
                        .bg(c.primary)
                        .text_color(c.primary_foreground)
                        .text_size(px(10.))
                        .line_height(px(16.))
                        .font_weight(FontWeight::BOLD)
                        .child(if item.badge > 99 { "99+".into() } else { item.badge.to_string() })
                });
                button
                    .relative()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .justify_center()
                    .gap(px(4.))
                    .min_h(px(56.))
                    .px(px(4.))
                    .rounded(corner)
                    .text_color(ink)
                    .font_weight(if item.active { FontWeight::BOLD } else { FontWeight::MEDIUM })
                    .when(!item.active, |d| d.hover(move |d| d.bg(over).text_color(over_ink)))
                    .child(div().relative().child(item.icon.size(px(22.))).children(badge))
                    .child(div().max_w_full().truncate().text_size(m.fs_small).line_height(m.fs_small * 1.25).child(item.label))
                    .when(ringed, |d| d.child(ring(&t, corner, px(-2.))))
            })
            .collect();
        div()
            .id(self.id)
            .role(Role::Navigation)
            .aria_label("Main")
            .flex_none()
            .w_full()
            .border_t_1()
            .border_color(c.sidebar_border)
            .bg(c.sidebar)
            .text_color(c.sidebar_foreground)
            .child(div().relative().flex().items_stretch().gap(px(4.)).p(px(6.)).children(mark).children(items).on_prepaint(
                move |b, window, cx| {
                    let moved = wide.update(cx, |w, _| std::mem::replace(w, b.size.width) != b.size.width);
                    if moved {
                        let wide = wide.clone();
                        window.on_next_frame(move |_, cx| wide.update(cx, |_, cx| cx.notify()));
                    }
                },
            ))
    }
}
