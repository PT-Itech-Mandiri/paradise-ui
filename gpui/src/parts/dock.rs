use super::base::Give;
use crate::motion::{hold, spring};
use crate::skin::{Skin as _, focus_of, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, Bounds, ElementId, FontWeight, Pixels, Role, SharedString, Window, div, px};
use gpui_base::{ElementExt as _, transition};
use std::rc::Rc;

/// Room left and right of the icons, which is also the room between them.
const GAP: f32 = 8.;

#[derive(Clone)]
struct Item {
    label: SharedString,
    icon: Icon,
}
/// A bar of icons that grow under the pointer and make room for each other. The one that has the keyboard grows too, and
/// the arrow keys go along it. With less movement it is a plain bar. You keep which one is current.
#[derive(IntoElement)]
pub struct Dock {
    id: ElementId,
    label: SharedString,
    items: Vec<Item>,
    current: Option<usize>,
    size: f32,
    most: f32,
    on_pick: Option<Give<usize>>,
}
impl Dock {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), items: vec![], current: None, size: 46., most: 1.55, on_pick: None }
    }
    pub fn item(mut self, label: impl Into<SharedString>, icon: Icon) -> Self {
        self.items.push(Item { label: label.into(), icon });
        self
    }
    /// Where one is now.
    pub fn current(mut self, at: usize) -> Self {
        self.current = Some(at);
        self
    }
    /// How large an icon is at rest.
    pub fn size(mut self, size: Pixels) -> Self {
        self.size = f32::from(size);
        self
    }
    /// How many times larger the one under the pointer is.
    pub fn most(mut self, most: f32) -> Self {
        self.most = most.max(1.);
        self
    }
    pub fn on_pick(mut self, then: impl Fn(&usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_pick = Some(Rc::new(then));
        self
    }
}
/// How large each of `n` icons is when the hand is at `x`, counted in icons from the left edge of the first one.
fn grow(n: usize, x: f32, most: f32) -> Vec<f32> {
    const REACH: f32 = 2.2;
    (0..n)
        .map(|i| {
            let far = (x - (i as f32 + 0.5)).abs() / REACH;
            if far >= 1. { 1. } else { 1. + (most - 1.) * (((far * std::f32::consts::PI).cos() + 1.) / 2.) }
        })
        .collect()
}
/// How far each icon moves aside for the others, in icons: they grow from the middle of the bar outwards, and the point
/// under the hand stays where it is.
fn aside(sizes: &[f32], x: f32) -> Vec<f32> {
    let mut places = vec![];
    let mut run = 0.;
    for size in sizes {
        places.push(run + size / 2.);
        run += size;
    }
    let i = (x.floor().max(0.) as usize).min(sizes.len().saturating_sub(1));
    let part = (x - i as f32).clamp(0., 1.);
    let shift = x - (places.get(i).copied().unwrap_or(0.) + (part - 0.5) * sizes.get(i).copied().unwrap_or(1.));
    places.iter().enumerate().map(|(i, place)| place + shift - (i as f32 + 0.5)).collect()
}
impl RenderOnce for Dock {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, s) = (&t.colours, &t.shape);
        let n = self.items.len();
        let size = self.size;
        let one = size + GAP;
        let calm = cx.reduce_motion();
        let bounds = window.use_keyed_state((self.id.clone(), "bounds"), cx, |_, _| Bounds::<Pixels>::default());
        // Where the pointer is, in icons, and the one under it.
        let hand = window.use_keyed_state((self.id.clone(), "hand"), cx, |_, _| None::<f32>);
        let mut focused = None;
        let focus: Vec<_> = (0..n)
            .map(|i| {
                let id: ElementId = (self.id.clone(), format!("item-{i}")).into();
                let (focus, ringed) = focus_of(&id, window, cx);
                if ringed {
                    focused = Some(i);
                }
                (id, focus, ringed)
            })
            .collect();
        let handles: Vec<gpui::FocusHandle> = focus.iter().map(|(_, focus, _)| focus.clone()).collect();
        let pointed = *hand.read(cx);
        let target = pointed.or(focused.map(|i| i as f32 + 0.5)).filter(|_| !calm);
        let up_id: ElementId = (self.id.clone(), "up").into();
        let up = spring(up_id, if target.is_some() { 1. } else { 0. }, 300., 0.003, window, cx);
        let x_id: ElementId = (self.id.clone(), "x").into();
        let last = window.use_keyed_state((self.id.clone(), "last"), cx, |_, _| n as f32 / 2.);
        let x_to = target.unwrap_or(*last.read(cx));
        last.update(cx, |l, _| *l = x_to);
        // The first touch is where the hand is, and only the height has to come.
        if up < 0.02 {
            hold(x_id.clone(), x_to, 0., window, cx);
        }
        let x = spring(x_id, x_to, 420., 0.002, window, cx);
        let grown: Vec<f32> = grow(n, x, self.most).iter().map(|s| 1. + (s - 1.) * up).collect();
        let moved: Vec<f32> = aside(&grown, x).iter().map(|v| v * up).collect();
        let (from, to) = match (moved.first(), moved.last()) {
            (Some(first), Some(end)) => (
                (first - (grown[0] - 1.) / 2.) * one,
                (end + (grown[n - 1] - 1.) / 2.) * one,
            ),
            _ => (0., 0.),
        };
        let wide = n as f32 * one + GAP * 2.;
        let high = size + 12.;
        let round = s.r_box.min(px(20.));
        let mut bar = div()
            .id(self.id.clone())
            .role(Role::Navigation)
            .aria_label(self.label)
            .relative()
            .flex_none()
            .w(px(wide))
            .h(px(high))
            .child(
                div()
                    .absolute()
                    .top_0()
                    .bottom_0()
                    .left(px(from))
                    .w(px(wide + to - from))
                    .rounded(round)
                    .line(s.bw_pop.max(px(1.)), c.edge)
                    .bg(c.popover),
            );
        let hovered = pointed.map(|x| (x.floor().max(0.) as usize).min(n.saturating_sub(1)));
        for (i, (item, (id, focus, ringed))) in self.items.into_iter().zip(focus).enumerate() {
            let here = self.current == Some(i);
            let big = size * grown[i];
            let centre = GAP + (i as f32 + 0.5) * one + moved[i] * one;
            let shown = transition((id.clone(), "word"), if hovered == Some(i) || ringed { 1_f32 } else { 0. }, t.fast(), window, cx);
            let keys: Vec<gpui::FocusHandle> = handles.clone();
            let then = self.on_pick.clone();
            let (ground, ink) = if here { (c.primary, c.primary_foreground) } else { (c.muted, c.foreground) };
            let button = div()
                .id(id)
                .role(Role::Button)
                .aria_label(item.label.clone())
                .aria_selected(here)
                .absolute()
                .left(px(centre - big / 2.))
                .bottom(px(6.))
                .size(px(big))
                .flex()
                .items_center()
                .justify_center()
                .rounded(s.r_control.min(px(12.)))
                .bg(ground)
                .cursor_pointer()
                .track_focus(&focus.tab_stop(true))
                .when_some(then, |d, then| d.on_click(move |_, window, cx| then(&i, window, cx)))
                .on_key_down(move |e, window, cx| {
                    let to = match e.keystroke.key.as_str() {
                        "right" => (i + 1) % n,
                        "left" => (i + n - 1) % n,
                        "home" => 0,
                        "end" => n - 1,
                        _ => return,
                    };
                    cx.stop_propagation();
                    if let Some(next) = keys.get(to) {
                        next.focus(window, cx);
                    }
                })
                .child(item.icon.size(px(big * 0.52)).colour(ink))
                .when(ringed, |d| d.child(ring(&t, s.r_control.min(px(12.)), px(2.))));
            bar = bar.child(button).when(shown > 0.01, |d| {
                d.child(
                    div().absolute().left(px(centre - 60.)).w(px(120.)).bottom(px(6. + big + 7.)).flex().justify_center().opacity(shown).child(
                        div()
                            .rounded(s.r_tag)
                            .bg(c.foreground)
                            .text_color(c.background)
                            .px(px(8.))
                            .py(px(2.))
                            .text_size(px(14.))
                            .font_weight(FontWeight::SEMIBOLD)
                            .whitespace_nowrap()
                            .child(item.label),
                    ),
                )
            });
        }
        let measure = bounds.clone();
        let (over, off) = (hand.clone(), hand);
        bar.on_prepaint(move |b, _, cx| measure.update(cx, |m, _| *m = b))
            .on_mouse_move(move |e, _, cx| {
                let b = *bounds.read(cx);
                let x = (f32::from(e.position.x - b.left()) - GAP) / one;
                let x = x.clamp(0., n as f32);
                over.update(cx, |h, cx| {
                    if *h != Some(x) {
                        *h = Some(x);
                        cx.notify();
                    }
                })
            })
            .on_hover(move |over, _, cx| {
                if !*over {
                    off.update(cx, |h, cx| {
                        *h = None;
                        cx.notify();
                    })
                }
            })
    }
}
#[cfg(test)]
mod tests {
    use super::{aside, grow};
    #[test]
    fn the_one_under_the_hand_is_largest_and_stays() {
        let sizes = grow(5, 2.5, 1.5);
        assert_eq!(sizes[2], 1.5);
        assert!(sizes[1] > 1. && sizes[1] < 1.5);
        assert!(aside(&sizes, 2.5)[2].abs() < 1e-5);
    }
}
