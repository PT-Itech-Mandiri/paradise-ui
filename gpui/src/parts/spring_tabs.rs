use super::key_paint::{CapTone, housing, round};
use crate::Theme;
use crate::colour::shadow;
use crate::icon::Icon;
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, Bounds, ElementId, FontWeight, Pixels, SharedString, Window, black, div, px};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// The narrowest the cap gets.
const LEAST: f32 = 28.;

/// One of the tabs of [`SpringTabs`].
pub struct SpringTab {
    value: SharedString,
    label: SharedString,
    icon: Option<Icon>,
    badge: Option<SharedString>,
}
impl SpringTab {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self { value: value.into(), label: label.into(), icon: None, badge: None }
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    /// A small number after the words.
    pub fn badge(mut self, badge: impl Into<SharedString>) -> Self {
        self.badge = Some(badge.into());
        self
    }
}
#[derive(Default)]
struct Places {
    list: Bounds<Pixels>,
    tabs: Vec<Bounds<Pixels>>,
    /// Where the cap was going last, to know which end is in front.
    last: Option<(f32, f32, bool)>,
}

/// Tabs in a tray with one painted cap that is pulled from tab to tab: the end in front is quick, the one behind comes
/// after, so it stretches and catches up. You keep the value.
#[derive(IntoElement)]
pub struct SpringTabs {
    id: ElementId,
    label: SharedString,
    tabs: Vec<SpringTab>,
    value: SharedString,
    tone: CapTone,
    on_change: Option<super::base::Give<SharedString>>,
}
impl SpringTabs {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            tabs: vec![],
            value: SharedString::default(),
            tone: CapTone::Navy,
            on_change: None,
        }
    }
    pub fn tab(mut self, tab: SpringTab) -> Self {
        self.tabs.push(tab);
        self
    }
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = value.into();
        self
    }
    pub fn tone(mut self, tone: CapTone) -> Self {
        self.tone = tone;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for SpringTabs {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let paint = self.tone.paint(&t);
        let places = window.use_keyed_state((self.id.clone(), "places"), cx, |_, _| Places::default());
        let count = self.tabs.len();
        let at = self.tabs.iter().position(|tab| tab.value == self.value).unwrap_or(0);
        let goal = {
            let p = places.read(cx);
            p.tabs.get(at).filter(|b| b.size.width > px(0.)).map(|b| {
                let l = f32::from(b.left() - p.list.left());
                (l, l + f32::from(b.size.width), f32::from(b.top() - p.list.top()), f32::from(b.size.height))
            })
        };
        let cap = goal.map(|(l, r, top, high)| {
            let onward = match places.read(cx).last {
                Some((was_l, was_top, onward)) => {
                    // To another row it goes at once, not across the words.
                    if was_top != top {
                        hold((self.id.clone(), "left"), l, 0., window, cx);
                        hold((self.id.clone(), "right"), r, 0., window, cx);
                    }
                    if was_l == l { onward } else { l > was_l }
                }
                None => true,
            };
            places.update(cx, |p, _| p.last = Some((l, top, onward)));
            let (front, behind) = (900., 420.);
            let left = spring((self.id.clone(), "left"), l, if onward { behind } else { front }, 0.3, window, cx);
            let right = spring((self.id.clone(), "right"), r, if onward { front } else { behind }, 0.3, window, cx);
            let wide = f32::from(places.read(cx).list.size.width);
            let left = left.min(wide - 4. - LEAST).max(4.);
            let right = right.min(wide - 4.).max(left + LEAST);
            div()
                .absolute()
                .left(px(left))
                .w(px(right - left))
                .top(px(top))
                .h(px(high))
                .rounded(round(&t, 1., 3., 11.))
                .bg(paint.cap)
                .shadow(vec![shadow(0., 1., 0., 0., paint.rim, true), shadow(0., 3., 0., 0., paint.wall, false)])
        });
        let ids: Vec<ElementId> = self.tabs.iter().map(|tab| (self.id.clone(), tab.value.clone()).into()).collect();
        let focuses: Vec<_> = ids.iter().map(|id| focus_of(id, window, cx)).collect();
        let values: Vec<SharedString> = self.tabs.iter().map(|tab| tab.value.clone()).collect();
        let fore = t.colours.foreground;
        let tabs: Vec<_> = self
            .tabs
            .into_iter()
            .enumerate()
            .map(|(i, tab)| {
                let on = i == at;
                let (focus, ringed) = &focuses[i];
                let measure = places.clone();
                let (press, key) = (self.on_change.clone(), self.on_change.clone());
                let value = tab.value.clone();
                let around: Vec<_> = focuses.iter().map(|f| f.0.clone()).collect();
                let values = values.clone();
                div()
                    .id(ids[i].clone())
                    .role(gpui::Role::Tab)
                    .aria_label(tab.label.clone())
                    .aria_selected(on)
                    .track_focus(&focus.clone().tab_stop(on))
                    .relative()
                    .flex()
                    .items_center()
                    .gap(px(6.))
                    .min_h(px(36.))
                    .px(px(14.))
                    .py(px(6.))
                    .cursor_pointer()
                    .text_size(px(14.))
                    .line_height(px(20.))
                    .font_weight(FontWeight::EXTRA_BOLD)
                    .text_color(if on { paint.on } else { fore.opacity(0.8) })
                    .when(!on, |d| d.hover(|d| d.text_color(fore)))
                    .on_prepaint(move |b, window, cx| {
                        let moved = measure.update(cx, |p, _| {
                            p.tabs.resize(count, Bounds::default());
                            std::mem::replace(&mut p.tabs[i], b) != b
                        });
                        if moved {
                            let measure = measure.clone();
                            window.on_next_frame(move |_, cx| measure.update(cx, |_, cx| cx.notify()));
                        }
                    })
                    .on_click(move |_, window, cx| {
                        if !on && let Some(then) = &press {
                            then(&value, window, cx)
                        }
                    })
                    .on_key_down(move |e, window, cx| {
                        let to = match e.keystroke.key.as_str() {
                            "right" => (i + 1) % count,
                            "left" => (i + count - 1) % count,
                            "home" => 0,
                            "end" => count - 1,
                            _ => return,
                        };
                        cx.stop_propagation();
                        around[to].focus(window, cx);
                        if let Some(then) = &key {
                            then(&values[to], window, cx)
                        }
                    })
                    .when_some(tab.icon, |d, icon| d.child(icon.size(px(16.))))
                    .child(tab.label)
                    .when_some(tab.badge, |d, badge| {
                        d.child(
                            div()
                                .px(px(6.))
                                .py(px(2.))
                                .rounded_full()
                                .text_size(px(11.))
                                .line_height(px(11.))
                                .map(|d| match (on, self.tone) {
                                    (true, CapTone::Yellow) => d.bg(paint.dim).text_color(paint.on),
                                    (true, _) => d.bg(paint.wall).text_color(paint.on),
                                    _ => d.bg(h.body).text_color(fore),
                                })
                                .child(badge),
                        )
                    })
                    .when(*ringed, |d| d.child(ring(&t, round(&t, 1., 3., 11.), px(1.))))
            })
            .collect();
        let measure = places.clone();
        div()
            .id(self.id)
            .role(gpui::Role::TabList)
            .aria_label(self.label)
            .relative()
            .flex()
            .flex_wrap()
            .flex_none()
            .items_center()
            .gap(px(4.))
            .p(px(4.))
            .pb(px(7.))
            .rounded(round(&t, 1.3, 4., 16.))
            .bg(h.tray)
            .shadow(vec![shadow(0., 2., 3., 0., black().opacity(if t.dark { 0.6 } else { 0.2 }), true)])
            .on_prepaint(move |b, _, cx| measure.update(cx, |p, _| p.list = b))
            .children(cap)
            .children(tabs)
    }
}
