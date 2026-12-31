use crate::colour::CLEAR;
use crate::skin::Skin as _;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, Bounds, ElementId, FontWeight, Pixels, SharedString, Window, div, px};
use gpui_base::{ElementExt as _, transition};
use std::rc::Rc;

/// The line round a tab that has the keys. It is there without colour the rest of the time, so nothing moves.
const RING: Pixels = px(2.);

/// One of the tabs: what it is called in your code, and on the screen.
#[derive(Clone)]
pub struct Tab {
    value: SharedString,
    label: SharedString,
    icon: Option<Icon>,
    disabled: bool,
}
impl Tab {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self { value: value.into(), label: label.into(), icon: None, disabled: false }
    }
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}
type Choose = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;

/// A row of tabs. The mark behind or under the chosen one moves to the next. Left and right go along the row, Enter chooses.
/// You draw what belongs to the chosen tab below it.
#[derive(IntoElement)]
pub struct Tabs {
    id: ElementId,
    tabs: Vec<Tab>,
    chosen: SharedString,
    on_change: Option<Choose>,
}
impl Tabs {
    pub fn new(id: impl Into<ElementId>, chosen: impl Into<SharedString>) -> Self {
        Self { id: id.into(), tabs: vec![], chosen: chosen.into(), on_change: None }
    }
    pub fn tab(mut self, tab: Tab) -> Self {
        self.tabs.push(tab);
        self
    }
    pub fn on_change(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
/// Where the list and its tabs were drawn last, so the mark knows where to go.
#[derive(Default)]
struct Places {
    list: Bounds<Pixels>,
    tabs: Vec<Bounds<Pixels>>,
}
impl RenderOnce for Tabs {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let count = self.tabs.len();
        let places = window.use_keyed_state((self.id.clone(), "places"), cx, |_, _| Places::default());
        let at = self.tabs.iter().position(|tab| tab.value == self.chosen);
        let height = m.h_md - s.tab_pad * 2.;
        let (_, line) = crate::theme::visible(px(1.), c.edge);

        // Both are measured inside their line. A tab always has one, for the keys, and the mark lies under it.
        let place = at.and_then(|i| {
            let p = places.read(cx);
            let b = p.tabs.get(i).copied().filter(|b| b.size.width > px(0.))?;
            Some((b.left() - p.list.left() - RING, b.size.width + RING * 2.))
        });
        let mark = place.map(|(left, wide)| {
            let left = transition((self.id.clone(), "mark"), left, t.slow(), window, cx);
            div()
                .absolute()
                .bottom(s.tab_pad)
                .left(left)
                .w(wide)
                .h(s.tab_mark_h.unwrap_or(height).min(height))
                .corners(&s.tab_mark_r)
                .line(s.tab_mark_line, c.edge)
                .bg(s.tab_mark)
                // A shadow inside counts from the inside of the line in CSS, and from its outside here.
                .shadow(
                    s.tab_mark_sh
                        .iter()
                        .map(|one| {
                            let mut one = one.clone();
                            if one.inset {
                                one.spread_radius += s.tab_mark_line;
                            }
                            one
                        })
                        .collect::<Vec<_>>(),
                )
        });
        let measure = |index: Option<usize>| {
            let places = places.clone();
            move |b: Bounds<Pixels>, window: &mut Window, cx: &mut App| {
                let moved = places.update(cx, |p, _| {
                    p.tabs.resize(count, Bounds::default());
                    let to = match index {
                        Some(i) => &mut p.tabs[i],
                        None => &mut p.list,
                    };
                    std::mem::replace(to, b) != b
                });
                if moved {
                    let places = places.clone();
                    window.on_next_frame(move |_, cx| places.update(cx, |_, cx| cx.notify()));
                }
            }
        };
        let tabs: Vec<_> = self
            .tabs
            .into_iter()
            .enumerate()
            .map(|(i, tab)| {
                let on = at == Some(i);
                let id: ElementId = (self.id.clone(), tab.value.clone()).into();
                let ink = if on { s.tab_on } else { c.muted_foreground };
                let then = self.on_change.clone();
                let value = tab.value.clone();
                let hover = c.foreground;
                gpui_base::Tab::new(id)
                    .selected(on)
                    .disabled(tab.disabled)
                    .accessibility_label(tab.label.clone())
                    .set_position(i + 1, count)
                    .relative()
                    .flex_none()
                    .gap(px(8.))
                    .h(height)
                    .px(m.pad_control - RING)
                    .line(RING, CLEAR)
                    .corners(&s.tab_mark_r)
                    .text_size(m.fs_control)
                    .font_weight(FontWeight::SEMIBOLD)
                    .text_color(ink)
                    .map(|d| if tab.disabled { d.opacity(0.45).cursor_not_allowed() } else { d.cursor_pointer() })
                    .when(!on && !tab.disabled, |d| d.hover(move |d| d.text_color(hover)))
                    // The ring lies inside, or the list would cut it off.
                    .focus_visible(|d| d.border_color(c.ring))
                    .on_click(move |_, window, cx| {
                        if let Some(then) = &then {
                            then(&value, window, cx)
                        }
                    })
                    .children(tab.icon)
                    .child(tab.label)
                    .on_prepaint(measure(Some(i)))
            })
            .collect();
        div().flex().max_w_full().child(
            gpui_base::Tabs::new(self.id.clone())
                .relative()
                .flex()
                .flex_none()
                .gap(s.tab_gap)
                .p(s.tab_pad)
                .rounded(s.tab_list_r)
                .lines(&s.tab_line, line)
                .bg(s.tab_list)
                .children(mark)
                .children(tabs)
                .on_prepaint(measure(None)),
        )
    }
}
