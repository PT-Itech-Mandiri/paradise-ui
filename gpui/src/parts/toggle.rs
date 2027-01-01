use super::base::{Give, Then, pressable};
use crate::colour::{CLEAR, mix};
use crate::feel::Feel;
use crate::skin::{Skin as _, inside, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Toggled, Window, div, px};
use std::rc::Rc;

/// On or off, such as bold in an editor. You keep the value: `on_change` says what it should become.
#[derive(IntoElement)]
pub struct Toggle {
    id: ElementId,
    label: SharedString,
    icon: Option<Icon>,
    only_icon: bool,
    on: bool,
    small: bool,
    disabled: bool,
    on_change: Option<Give<bool>>,
}
impl Toggle {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            icon: None,
            only_icon: false,
            on: false,
            small: false,
            disabled: false,
            on_change: None,
        }
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    /// Only the picture. The words are read aloud.
    pub fn icon_only(mut self, icon: Icon) -> Self {
        (self.icon, self.only_icon) = (Some(icon), true);
        self
    }
    pub fn on(mut self, on: bool) -> Self {
        self.on = on;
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
    pub fn on_change(mut self, then: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Toggle {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let on = self.on;
        let feel = Feel::of(&self.id, !self.disabled, &t, window, cx);
        let then = self.on_change.map(|then| Rc::new(move |window: &mut Window, cx: &mut App| then(&!on, window, cx)) as Then);
        let (button, ringed) = pressable(&self.id, self.label.clone(), self.disabled, then, window, cx);
        let ink = if on { c.link } else { mix(c.muted_foreground, c.foreground, feel.hover) };
        let ground = if on { c.accent } else { mix(CLEAR, c.accent, feel.hover) };
        let high = if self.small { m.h_sm } else { m.h_md };
        let sink = feel.sink(&t);
        let face = div()
            .absolute()
            .top(sink.height)
            .bottom(sink.height)
            .left(sink.width)
            .right(sink.width)
            .rounded(s.r_control)
            .line(s.bw_control, if on { c.link } else { CLEAR })
            .bg(feel.tone(ground, &t))
            .when(on, |d| d.shadow(inside(&s.sh_well, s.bw_control)));
        let one = button
            .relative()
            .flex_none()
            .justify_center()
            .gap(px(6.))
            .h(high)
            .min_w(high)
            .px(if self.small { px(8.) } else { px(10.) })
            .role(Role::Button)
            .aria_toggled(if on { Toggled::True } else { Toggled::False })
            .text_size(m.fs_control)
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(ink)
            .when(self.disabled, |d| d.opacity(0.45))
            .child(face)
            .children(self.icon.map(|i| div().relative().child(i.size(px(18.)).colour(ink))))
            .when(!self.only_icon, |d| d.child(div().relative().whitespace_nowrap().child(self.label)))
            .when(ringed, |d| d.child(ring(&t, s.r_control, px(2.))));
        feel.wire(one)
    }
}
/// Toggles in a row. [`ToggleGroup::many`] lets more than one be on.
#[derive(IntoElement)]
pub struct ToggleGroup {
    id: ElementId,
    label: SharedString,
    options: Vec<(SharedString, Toggle)>,
    chosen: Vec<SharedString>,
    many: bool,
    upright: bool,
    on_change: Option<Give<Vec<SharedString>>>,
}
impl ToggleGroup {
    /// `label` says what is chosen here. It is read aloud and not shown.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            options: vec![],
            chosen: vec![],
            many: false,
            upright: false,
            on_change: None,
        }
    }
    /// One of them: what it is called in your code, and the toggle itself. Its `on` and `on_change` are the group's.
    pub fn option(mut self, value: impl Into<SharedString>, toggle: Toggle) -> Self {
        self.options.push((value.into(), toggle));
        self
    }
    pub fn chosen(mut self, values: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.chosen = values.into_iter().map(Into::into).collect();
        self
    }
    pub fn many(mut self) -> Self {
        self.many = true;
        self
    }
    /// From top to bottom.
    pub fn upright(mut self) -> Self {
        self.upright = true;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Vec<SharedString>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for ToggleGroup {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, s) = (&t.colours, &t.shape);
        let (chosen, many, then) = (self.chosen, self.many, self.on_change);
        let toggles: Vec<_> = self
            .options
            .into_iter()
            .map(|(value, toggle)| {
                let is = chosen.contains(&value);
                let toggle = toggle.on(is);
                let Some(then) = then.clone() else { return toggle };
                let mut next = if many { chosen.clone() } else { vec![] };
                next.retain(|v| *v != value);
                if !is {
                    next.push(value);
                }
                toggle.on_change(move |_, window, cx| then(&next, window, cx))
            })
            .collect();
        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label)
            .flex()
            .flex_none()
            .items_center()
            .gap(px(2.))
            .p(px(2.))
            .rounded(s.r_control + px(3.))
            .line(s.bw_control, c.edge)
            .bg(c.card)
            .when(self.upright, |d| d.flex_col())
            .children(toggles)
    }
}
