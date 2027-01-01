use crate::skin::ring;
use crate::{Lightbox, LightboxState, Media, Pagination, Theme, page_rows};
use gpui::prelude::*;
use gpui::{App, ElementId, ObjectFit, Role, SharedString, Window, div, img, px};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// Pictures in a grid; a press opens one large. With [`Gallery::size`] the grid comes in numbered pages, and going on in the
/// large view turns the page behind it.
#[derive(IntoElement)]
pub struct Gallery {
    id: ElementId,
    label: SharedString,
    items: Vec<Media>,
    size: Option<usize>,
    noun: SharedString,
}
impl Gallery {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, items: impl IntoIterator<Item = Media>) -> Self {
        Self { id: id.into(), label: label.into(), items: items.into_iter().collect(), size: None, noun: "items".into() }
    }
    /// So many to a page.
    pub fn size(mut self, size: usize) -> Self {
        self.size = Some(size.max(1));
        self
    }
    /// What is counted, in the plural: "drawings".
    pub fn noun(mut self, noun: impl Into<SharedString>) -> Self {
        self.noun = noun.into();
        self
    }
}
#[derive(Default)]
struct At {
    page: usize,
    wide: gpui::Pixels,
    seen: usize,
}
impl RenderOnce for Gallery {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, s) = (&t.colours, &t.shape);
        let open = window.use_keyed_state((self.id.clone(), "open"), cx, |_, cx| cx.new(LightboxState::new)).read(cx).clone();
        let at = window.use_keyed_state((self.id.clone(), "at"), cx, |_, _| At::default());
        let total = self.items.len();
        let size = self.size.unwrap_or(total.max(1));
        let index = open.read(cx).index();
        if at.read(cx).seen != index {
            at.update(cx, |a, _| (a.seen, a.page) = (index, index / size + 1));
        }
        let (page, wide) = {
            let a = at.read(cx);
            (a.page.clamp(1, total.div_ceil(size).max(1)), a.wide)
        };
        let gap = px(8.);
        // Tiles of at least 144, and two where there is no room for that.
        let wide = if wide > px(0.) { wide } else { px(560.) };
        let across = (((wide + gap) / (px(144.) + gap)) as usize).max(2);
        let tile = (wide - gap * (across - 1) as f32) / across as f32;
        let tiles: Vec<_> = page_rows(page, total, size)
            .map(|i| {
                let item = &self.items[i];
                let open = open.clone();
                let press: super::base::Then = Rc::new(move |window, cx| open.update(cx, |o, cx| o.open(i, window, cx)));
                let id: ElementId = (self.id.clone(), SharedString::from(format!("tile-{i}"))).into();
                let label = format!("Open {}", item.alt);
                let (button, ringed) = super::base::pressable(&id, label, false, Some(press), window, cx);
                button
                    .relative()
                    .flex_none()
                    .size(tile)
                    .overflow_hidden()
                    .rounded(s.r_control)
                    .border(s.bw_control)
                    .border_color(c.edge)
                    .bg(c.muted)
                    .hover(|d| d.opacity(0.9))
                    .child(img(item.source.clone()).size_full().object_fit(ObjectFit::Cover).rounded(s.r_control))
                    .when(ringed, |d| d.child(ring(&t, s.r_control, px(0.))))
            })
            .collect();
        let pages = self.size.filter(|size| total > *size).map(|size| {
            let at = at.clone();
            Pagination::new((self.id.clone(), "pages"), page, total, size).noun(self.noun.clone()).on_page(move |to, _, cx| {
                at.update(cx, |a, cx| {
                    a.page = to;
                    cx.notify();
                })
            })
        });
        let measure = at.clone();
        div()
            .flex()
            .flex_col()
            .gap(px(12.))
            .w_full()
            .min_w_0()
            .child(
                div()
                    .id(self.id.clone())
                    .role(Role::List)
                    .aria_label(self.label.clone())
                    .flex()
                    .flex_wrap()
                    .gap(gap)
                    .children(tiles),
            )
            .children(pages)
            .child(Lightbox::new(&open, self.items).label(self.label))
            .on_prepaint(move |b, window, cx| {
                let moved = measure.update(cx, |a, _| std::mem::replace(&mut a.wide, b.size.width) != b.size.width);
                if moved {
                    let measure = measure.clone();
                    window.on_next_frame(move |_, cx| measure.update(cx, |_, cx| cx.notify()));
                }
            })
    }
}
