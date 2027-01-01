use super::base::Give;
use crate::skin::{Skin as _, focus_of, inside, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Pixels, SharedString, Window, div, px};
use gpui_base::{ElementExt as _, transition};
use std::rc::Rc;

/// One choice of a [`SegmentedControl`].
pub struct Segment {
    value: SharedString,
    label: SharedString,
    icon: Option<Icon>,
    only_icon: bool,
    disabled: bool,
}
impl Segment {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self { value: value.into(), label: label.into(), icon: None, only_icon: false, disabled: false }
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
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}
/// One of two to five short choices, all in sight and equally wide. The mark glides to the chosen one. The arrow keys go from
/// one to the next.
#[derive(IntoElement)]
pub struct SegmentedControl {
    id: ElementId,
    label: SharedString,
    chosen: SharedString,
    segments: Vec<Segment>,
    small: bool,
    disabled: bool,
    on_change: Option<Give<SharedString>>,
}
impl SegmentedControl {
    /// `label` says what is chosen here. It is read aloud and not shown.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, chosen: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            chosen: chosen.into(),
            segments: vec![],
            small: false,
            disabled: false,
            on_change: None,
        }
    }
    pub fn segment(mut self, segment: Segment) -> Self {
        self.segments.push(segment);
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
    pub fn on_change(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
/// The widest of the segments, which all the others take.
#[derive(Default)]
struct Wide(Pixels);
impl RenderOnce for SegmentedControl {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let wide = window.use_keyed_state((self.id.clone(), "wide"), cx, |_, _| Wide::default());
        let each = wide.read(cx).0;
        let at = self.segments.iter().position(|one| one.value == self.chosen);
        let count = self.segments.len();
        let high = if self.small { m.h_sm } else { m.h_md };
        let corner = (s.r_control - px(3.)).max(px(0.));
        let mark = at.filter(|_| each > px(0.)).map(|i| {
            let left = transition((self.id.clone(), "mark"), px(3.) + each * i as f32, t.mark(), window, cx);
            let shadows = s.sh_key.clone();
            div()
                .absolute()
                .top(px(3.))
                .bottom(px(3.))
                .left(left)
                .w(each)
                .rounded(corner)
                .line(px(1.), c.edge)
                .bg(s.raise)
                .shadow(shadows)
        });
        let segments: Vec<_> = self
            .segments
            .into_iter()
            .enumerate()
            .map(|(i, one)| {
                let id: ElementId = (self.id.clone(), one.value.clone()).into();
                let on = at == Some(i);
                let off = self.disabled || one.disabled;
                let (focus, ringed) = focus_of(&id, window, cx);
                let ink = if on { c.foreground } else { c.muted_foreground };
                let (then, value) = (self.on_change.clone(), one.value);
                let wide = wide.clone();
                let inner = div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .gap(px(6.))
                    .px(if one.only_icon { px(8.) } else { px(12.) })
                    .children(one.icon.map(|i| i.size(px(16.))))
                    .when(!one.only_icon, |d| d.child(div().whitespace_nowrap().child(one.label.clone())))
                    .on_prepaint(move |b, window, cx| {
                        let grew = wide.update(cx, |w, _| {
                            let grew = b.size.width > w.0 + px(0.5);
                            w.0 = w.0.max(b.size.width);
                            grew
                        });
                        if grew {
                            let wide = wide.clone();
                            window.on_next_frame(move |_, cx| wide.update(cx, |_, cx| cx.notify()));
                        }
                    });
                let hover = c.foreground;
                gpui_base::Radio::new(id)
                    .track_focus(&focus)
                    .checked(on)
                    .disabled(off)
                    .set_position(i + 1, count)
                    .accessibility_label(one.label)
                    .on_change(move |_, _, window, cx| {
                        if let Some(then) = &then {
                            then(&value, window, cx)
                        }
                    })
                    .relative()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .h_full()
                    .when(each > px(0.), |d| d.w(each))
                    .rounded(corner)
                    .text_color(ink)
                    .map(|d| if off { d.cursor_not_allowed() } else { d.cursor_pointer() })
                    .when(one.disabled, |d| d.opacity(0.45))
                    .when(!on && !off, |d| d.hover(move |d| d.text_color(hover)))
                    .child(inner)
                    .when(ringed, |d| d.child(ring(&t, corner, px(-1.))))
            })
            .collect();
        let group = gpui_base::RadioGroup::new(self.id)
            .axis(gpui::Axis::Horizontal)
            .aria_label(self.label)
            .relative()
            .flex()
            .flex_none()
            .h(high)
            .p(px(3.))
            .rounded(s.r_control + px(1.))
            .line(s.bw_control, c.edge)
            .bg(c.muted)
            .shadow(inside(&s.sh_well, s.bw_control))
            .text_size(m.fs_small)
            .font_weight(FontWeight::SEMIBOLD)
            .children(mark)
            .children(segments);
        div().flex().child(if self.disabled { group.opacity(0.5) } else { group })
    }
}
