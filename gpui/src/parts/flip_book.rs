use super::show_kit::{bounds_of, follow, hand_of, take};
use crate::colour::mix;
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use crate::{ButtonVariant, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{
    AnyElement, App, ElementId, FontWeight, Hsla, Pixels, Role, SharedString, Size, Window, div, linear_color_stop,
    linear_gradient, px, size,
};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// How far a cover stands out round the pages.
const BOARD: f32 = 7.;
/// Where the page is wide enough for two of them.
const TWO: f32 = 560.;
type Page = Rc<dyn Fn(Size<Pixels>) -> AnyElement>;
type OnPage = Rc<dyn Fn(usize, &mut App)>;

/// A book with a cover. Pull a page, press its half, or use the arrow keys, Home and End. Two pages side by side where there
/// is room, one where there is not. Press on as fast as you like: every leaf goes over by itself. With less movement the
/// next pages are simply there.
#[derive(IntoElement)]
pub struct FlipBook {
    id: ElementId,
    label: SharedString,
    pages: Vec<Page>,
    cover: Option<Page>,
    cover_colour: Option<Hsla>,
    sections: Vec<(SharedString, usize, Hsla)>,
    ratio: f32,
    max_page: f32,
    on_change: Option<OnPage>,
}
impl FlipBook {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            pages: vec![],
            cover: None,
            cover_colour: None,
            sections: vec![],
            ratio: 5. / 7.,
            max_page: 300.,
            on_change: None,
        }
    }
    /// With the first page that is open, counted from 1: 0 is the front cover and one more than the pages the back.
    pub fn on_change(mut self, on: impl Fn(usize, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(on));
        self
    }
    /// The next page, drawn to fill `size`.
    pub fn page<E: IntoElement>(mut self, page: impl Fn(Size<Pixels>) -> E + 'static) -> Self {
        self.pages.push(Rc::new(move |s| page(s).into_any_element()));
        self
    }
    /// A cover in front, with what is stamped on it, and a plain one behind.
    pub fn cover<E: IntoElement>(mut self, colour: Hsla, cover: impl Fn(Size<Pixels>) -> E + 'static) -> Self {
        self.cover = Some(Rc::new(move |s| cover(s).into_any_element()));
        self.cover_colour = Some(colour);
        self
    }
    /// A tab at the edge that goes to `page`, counted from 1.
    pub fn section(mut self, label: impl Into<SharedString>, page: usize, colour: Hsla) -> Self {
        self.sections.push((label.into(), page, colour));
        self
    }
    /// Width of a page for a height of 1.
    pub fn ratio(mut self, ratio: f32) -> Self {
        self.ratio = ratio;
        self
    }
    /// The widest a page gets, in pixels.
    pub fn max_page(mut self, wide: f32) -> Self {
        self.max_page = wide;
        self
    }
}
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Side {
    Front,
    Back,
    /// The inside of a cover.
    Inside,
    Page(usize),
}
/// What lies to the left and to the right at each view, from the first to the last.
fn views(count: usize, covers: bool, two: bool) -> Vec<(Option<Side>, Option<Side>)> {
    let pages = (0..count).map(Side::Page);
    if !two {
        let all: Vec<Side> = match covers {
            true => std::iter::once(Side::Front).chain(pages).chain([Side::Back]).collect(),
            false => pages.collect(),
        };
        return all.into_iter().map(|s| (None, Some(s))).collect();
    }
    let mut sides: Vec<Option<Side>> = vec![];
    if covers {
        sides.extend([Some(Side::Front), Some(Side::Inside)]);
    } else {
        sides.push(None);
    }
    sides.extend(pages.map(Some));
    if count % 2 == 1 {
        sides.push(None);
    }
    if covers {
        sides.extend([Some(Side::Inside), Some(Side::Back)]);
    }
    let last = sides.len() / 2;
    let first = usize::from(!covers);
    (first..=if covers { last } else { last.max(1) })
        .map(|v| {
            let left = (v > 0).then(|| sides.get(v * 2 - 1).copied().flatten()).flatten();
            (left, sides.get(v * 2).copied().flatten())
        })
        .collect()
}
#[derive(Default)]
struct Book {
    view: usize,
    /// The page that is kept when the book goes from one page to two or back.
    page: usize,
    two: Option<bool>,
    last: usize,
}
impl RenderOnce for FlipBook {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let (at_box, keep) = bounds_of(self.id.clone(), window, cx);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let room = if at_box.size.width > px(0.) { f32::from(at_box.size.width) } else { 700. };
        let two = room >= TWO;
        let covers = self.cover.is_some();
        let count = self.pages.len();
        let w = self.max_page.min(if two { (room - 2. * (BOARD + 36.)) / 2. } else { room - 2. * (BOARD + 8.) }).round().max(80.);
        let h = (w / self.ratio).round();
        let plan = views(count, covers, two);
        let last = plan.len().saturating_sub(1);
        let book = window.use_keyed_state((self.id.clone(), "book"), cx, |_, _| Book::default());
        book.update(cx, |b, _| {
            // A shut book stays shut; an open one stays at its page.
            if b.two.is_some_and(|was| was != two) && b.view > 0 {
                let page = Some(Side::Page(b.page));
                let found = plan.iter().position(|v| v.0 == page || v.1 == page).unwrap_or(0);
                b.view = if b.view >= b.last { last } else { found };
            }
            // Only what was measured counts.
            if at_box.size.width > px(0.) {
                (b.two, b.last) = (Some(two), last);
            }
            b.view = b.view.min(last);
        });
        let view = book.read(cx).view;
        let view_of = |page: usize| {
            let side = Some(Side::Page(page.saturating_sub(1)));
            plan.iter().position(|v| v.0 == side || v.1 == side).unwrap_or(0)
        };
        let page_of = |v: usize| {
            plan.get(v).and_then(|(l, r)| {
                [l, r].into_iter().find_map(|s| match s {
                    Some(Side::Page(p)) => Some(*p),
                    _ => None,
                })
            })
        };
        let pages_of: Vec<Option<usize>> = (0..plan.len()).map(page_of).collect();
        let go: Rc<dyn Fn(usize, &mut App)> = {
            let book = book.clone();
            let on_change = self.on_change.clone();
            Rc::new(move |to, cx| {
                let to = to.min(last);
                if book.read(cx).view == to {
                    return;
                }
                let shown = pages_of.get(to).copied().flatten();
                book.update(cx, |b, cx| {
                    b.view = to;
                    if let Some(p) = shown {
                        b.page = p;
                    }
                    cx.notify();
                });
                if let Some(on) = &on_change {
                    on(shown.map_or(if to == 0 { 0 } else { count + 1 }, |p| p + 1), cx)
                }
            })
        };
        let hand = hand_of(self.id.clone(), window, cx);
        let grip = hand.read(cx).grip.filter(|g| g.moved);
        let calm = cx.reduce_motion();
        let pos_id = ElementId::from((self.id.clone(), "pos"));
        // One leaf follows the finger, as far as the page beside.
        let dragged = grip.filter(|_| !calm).map(|g| (view as f32 - g.by().0 / (w * 1.4)).clamp(
            view.saturating_sub(1) as f32,
            (view + 1).min(last) as f32,
        ));
        let pos = if let Some(at) = dragged {
            hold(pos_id.clone(), at, 0., window, cx);
            at
        } else {
            spring(pos_id.clone(), view as f32, 130., 0.002, window, cx)
        };
        let from = (pos.floor().max(0.) as usize).min(last);
        let to = (from + 1).min(last);
        let part = (pos - from as f32).clamp(0., 1.);
        let colour = self.cover_colour.unwrap_or(c.primary);
        let inside = mix(c.card, colour, 0.16);
        let page_size = size(px(w), px(h));
        let (pages, cover) = (self.pages, self.cover);
        // A side of the paper, as large as a page.
        let leaf = move |side: Side, left: bool| -> gpui::Div {
            let base = div().relative().w(px(w)).h(px(h)).overflow_hidden().text_color(c.card_foreground);
            let numbered = |p: usize| {
                let number = div().absolute().bottom(px(8.)).text_size(px(12.)).text_color(c.muted_foreground).child(format!("{}", p + 1));
                if left { number.left(px(16.)) } else { number.right(px(16.)) }
            };
            match side {
                Side::Page(p) => {
                    let (start, end) = (c.card.opacity(0.), gpui::black().opacity(0.1));
                    // The fold in the middle throws a little shade.
                    let fold = div().absolute().top_0().bottom_0().w(px(24.));
                    let fold = if left {
                        fold.right_0().bg(linear_gradient(90., linear_color_stop(start, 0.), linear_color_stop(end, 1.)))
                    } else {
                        fold.left_0().bg(linear_gradient(270., linear_color_stop(start, 0.), linear_color_stop(end, 1.)))
                    };
                    base.bg(c.card).children(pages.get(p).map(|page| page(page_size))).child(numbered(p)).child(fold)
                }
                Side::Front => base
                    .bg(colour)
                    .text_color(gpui::rgb(0xF7ECD8))
                    .rounded_r(px(6.))
                    .children(cover.as_ref().map(|cover| cover(page_size)))
                    .child(div().absolute().top_0().bottom_0().left(px(12.)).w(px(2.)).bg(gpui::black().opacity(0.2))),
                Side::Back => base.bg(colour).rounded_l(px(6.)),
                Side::Inside => base.bg(inside),
            }
        };
        let width = if two { w * 2. } else { w };
        // A closed book lies in the middle, on its one side.
        let shut = |v: usize| {
            if !two || !covers {
                0.
            } else if v == 0 {
                -w / 2.
            } else if v == last {
                w / 2.
            } else {
                0.
            }
        };
        let shift = shut(from) + (shut(to) - shut(from)) * part;
        let (here, there) = (plan.get(from).copied().unwrap_or((None, None)), plan.get(to).copied().unwrap_or((None, None)));
        let moving = part > 0.001 && part < 0.999;
        // A slot of the open book: `x` from its left edge, `wide` shown of the side, from its left or from its right edge.
        let slot = |x: f32, wide: f32, from_right: bool, side: Side, left: bool| {
            let sheet = leaf(side, left);
            let sheet = div().absolute().top_0().map(|d| if from_right { d.right_0() } else { d.left_0() }).child(sheet);
            div().absolute().left(px(x)).top_0().w(px(wide)).h(px(h)).overflow_hidden().child(sheet)
        };
        let mut open: Vec<AnyElement> = vec![];
        let right_at = if two { w } else { 0. };
        if !moving {
            let (l, r) = if part >= 0.999 { there } else { here };
            open.extend(l.map(|s| slot(0., w, false, s, true).into_any_element()));
            open.extend(r.map(|s| slot(right_at, w, false, s, false).into_any_element()));
        } else if two {
            // Under the leaf lie the left side it comes from and the right side it goes to.
            open.extend(here.0.map(|s| slot(0., w, false, s, true).into_any_element()));
            open.extend(there.1.map(|s| slot(w, w, false, s, false).into_any_element()));
            let (x, wide, side, left) = if part < 0.5 {
                (w, w * (1. - part * 2.), here.1, false)
            } else {
                let wide = w * (part * 2. - 1.);
                (w - wide, wide, there.0, true)
            };
            if let Some(side) = side {
                open.push(slot(x, wide, left, side, left).into_any_element());
                let edge = if left { x } else { x + wide };
                open.push(shade(edge, h, left).into_any_element());
            }
        } else {
            open.extend(there.1.map(|s| slot(0., w, false, s, false).into_any_element()));
            if let Some(side) = here.1 {
                let wide = w * (1. - part);
                open.push(slot(0., wide, true, side, false).into_any_element());
                open.push(shade(wide, h, false).into_any_element());
            }
        }
        let board = {
            let (l, r) = if part >= 0.5 { there } else { here };
            let (start, wide) = match (two, l.is_some() || !two, r.is_some()) {
                (true, false, _) => (w, w),
                (true, true, false) => (0., w),
                _ => (0., width),
            };
            let closed = matches!(r, Some(Side::Front)) || matches!(l, Some(Side::Back)) && r.is_none() || matches!(r, Some(Side::Back));
            div()
                .absolute()
                .left(px(start - if closed { 2. } else { BOARD }))
                .top(px(-if closed { 2. } else { BOARD }))
                .w(px(wide + if closed { 6. } else { BOARD * 2. }))
                .h(px(h + if closed { 6. } else { BOARD * 2. }))
                .rounded(px(10.))
                .when(covers, |d| d.bg(mix(colour, gpui::black(), 0.18)))
                .shadow(vec![crate::colour::shadow(0., 14., 26., 0., gpui::Hsla::from(gpui::rgb(0x1e140e)).opacity(0.28), false)])
        };
        let words: SharedString = match plan.get(view) {
            Some((None, Some(Side::Front))) => "Front cover".into(),
            Some((_, Some(Side::Back))) | Some((Some(Side::Back), None)) => "Back cover".into(),
            Some((l, r)) => {
                let shown: Vec<String> = [l, r]
                    .into_iter()
                    .filter_map(|s| match s {
                        Some(Side::Page(p)) => Some((p + 1).to_string()),
                        _ => None,
                    })
                    .collect();
                format!("Page {} of {count}", shown.join("–")).into()
            }
            None => "".into(),
        };
        let upto = [plan.get(view).and_then(|v| v.0), plan.get(view).and_then(|v| v.1)]
            .into_iter()
            .filter_map(|s| match s {
                Some(Side::Page(p)) => Some(p + 1),
                _ => None,
            })
            .max()
            .unwrap_or(if view == 0 { 0 } else { count });
        let section = self.sections.iter().rposition(|s| s.1 <= upto);
        let closed = covers && (view == 0 || view == last);
        let tabs: Vec<_> = self
            .sections
            .iter()
            .enumerate()
            .map(|(i, (label, page, colour))| {
                let passed = view_of(*page) <= view && view < last;
                let each = (h - 32.) / self.sections.len() as f32;
                let out = if section == Some(i) { 36. } else { 30. };
                let x = if passed && two { -out + 2. } else { width - 2. };
                let (go, target) = (go.clone(), view_of(*page));
                let id = ElementId::from((ElementId::from((self.id.clone(), "tab")), label.clone()));
                let (focus, ringed) = focus_of(&id, window, cx);
                div()
                    .id(id)
                    .role(Role::Button)
                    .aria_label(label.clone())
                    .track_focus(&focus.tab_stop(!closed))
                    .absolute()
                    .left(px(x))
                    .top(px(16. + i as f32 * each))
                    .w(px(out))
                    .h(px(each - 6.))
                    .flex()
                    .flex_col()
                    .items_center()
                    .justify_center()
                    .overflow_hidden()
                    .rounded(px(6.))
                    .bg(*colour)
                    .text_color(gpui::white())
                    .text_size(px(11.))
                    .line_height(px(12.))
                    .font_weight(FontWeight::BOLD)
                    .cursor_pointer()
                    // GPUI does not turn letters, so the name stands one letter under the other.
                    .children(label.chars().take(((each - 10.) / 12.).max(1.) as usize).map(|c| div().child(c.to_string())))
                    .when(ringed, |d| d.child(ring(&t, px(6.), px(1.))))
                    .on_click(move |_, _, cx| go(target, cx))
            })
            .collect();
        let (keys, prev, next, let_go) = (go.clone(), go.clone(), go.clone(), go);
        let origin = f32::from(at_box.center().x);
        let stage = take(
            div()
                .id((self.id.clone(), "stage"))
                .role(Role::Group)
                .aria_label(format!("{}, {words}. Arrow keys turn the pages.", self.label))
                .track_focus(&focus.tab_stop(true))
                .relative()
                .w_full()
                .h(px(h + (BOARD + 4.) * 2.))
                .overflow_hidden()
                .cursor_grab()
                .on_key_down(move |e, _, cx| {
                    let to = match e.keystroke.key.as_str() {
                        "right" | "pagedown" => view + 1,
                        "left" | "pageup" => view.saturating_sub(1),
                        "home" => 0,
                        "end" => last,
                        _ => return,
                    };
                    cx.stop_propagation();
                    keys(to, cx)
                }),
            &hand,
            0,
        )
        .child(
            div()
                .absolute()
                .left(px((room - width) / 2. + shift))
                .top(px(BOARD + 4.))
                .w(px(width))
                .h(px(h))
                .when(!closed, |d| d.children(tabs))
                .child(board)
                .children(open)
                .when(ringed, |d| d.child(ring(&t, px(6.), px(BOARD)))),
        )
        .child(follow(&hand, move |_, g, _, cx| {
            if !g.moved {
                // A press on the right goes on, on the left back. A closed book opens.
                let x = f32::from(g.at.x) - origin;
                let back = x < 0. && !(covers && view == 0);
                return let_go(if back || covers && view == last { view.saturating_sub(1) } else { view + 1 }, cx);
            }
            let far = g.by().0 + g.speed.0 * 0.15;
            if far < -w * 0.35 {
                let_go(view + 1, cx)
            } else if far > w * 0.35 {
                let_go(view.saturating_sub(1), cx)
            }
        }));
        div()
            .id(self.id.clone())
            .flex()
            .flex_col()
            .items_center()
            .gap(px(12.))
            .w_full()
            .on_prepaint(keep)
            .child(stage)
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(8.))
                    .child(
                        IconButton::new((self.id.clone(), "back"), Icon::ChevronLeft, "Page back")
                            .variant(ButtonVariant::Outline)
                            .disabled(view == 0)
                            .on_click(move |_, _, cx| prev(view.saturating_sub(1), cx)),
                    )
                    .child(
                        div()
                            .min_w(px(144.))
                            .flex()
                            .justify_center()
                            .text_size(m.fs_small)
                            .font_weight(FontWeight::SEMIBOLD)
                            .text_color(c.muted_foreground)
                            .child(words),
                    )
                    .child(
                        IconButton::new((self.id, "on"), Icon::ChevronRight, "Page on")
                            .variant(ButtonVariant::Outline)
                            .disabled(view >= last)
                            .on_click(move |_, _, cx| next(view + 1, cx)),
                    ),
            )
    }
}
/// The shade the edge of a turning leaf throws beside it.
fn shade(edge: f32, high: f32, to_left: bool) -> gpui::Div {
    let (dark, none) = (gpui::black().opacity(0.28), gpui::black().opacity(0.));
    let angle = if to_left { 270. } else { 90. };
    div()
        .absolute()
        .left(px(if to_left { edge - 18. } else { edge }))
        .top_0()
        .w(px(18.))
        .h(px(high))
        .bg(linear_gradient(angle, linear_color_stop(dark, 0.), linear_color_stop(none, 1.)))
}

/// What is stamped on a cover: a picture, a title and a line under it.
#[derive(IntoElement)]
pub struct BookCover {
    title: SharedString,
    note: Option<SharedString>,
    body: Vec<AnyElement>,
}
impl BookCover {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self { title: title.into(), note: None, body: vec![] }
    }
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
}
impl ParentElement for BookCover {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.body.extend(elements);
    }
}
impl RenderOnce for BookCover {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        div()
            .size_full()
            .flex()
            .flex_col()
            .gap(px(16.))
            .p(px(22.))
            .pl(px(34.))
            .child(div().flex_1().min_h_0().flex().items_center().justify_center().children(self.body))
            .child(
                div()
                    .child(super::base::heading(&t, self.title).text_size(px(26.)).line_height(px(28.)))
                    .children(self.note.map(|n| div().mt(px(6.)).text_size(px(14.)).font_weight(FontWeight::SEMIBOLD).child(n))),
            )
    }
}
/// A page with a heading and room at its edges and at the foot for its number.
#[derive(IntoElement)]
pub struct BookPage {
    title: Option<SharedString>,
    note: Option<SharedString>,
    body: Vec<AnyElement>,
}
impl BookPage {
    pub fn new() -> Self {
        Self { title: None, note: None, body: vec![] }
    }
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
}
impl Default for BookPage {
    fn default() -> Self {
        Self::new()
    }
}
impl ParentElement for BookPage {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.body.extend(elements);
    }
}
impl RenderOnce for BookPage {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let note = self.note;
        div()
            .size_full()
            .flex()
            .flex_col()
            .gap(px(12.))
            .p(px(16.))
            .pb(px(32.))
            .children(self.title.map(|title| {
                div()
                    .flex()
                    .justify_between()
                    .gap(px(12.))
                    .child(super::base::heading(&t, title).text_size(px(14.)))
                    .children(note.map(|n| {
                        div().text_size(px(12.)).font_weight(FontWeight::SEMIBOLD).text_color(t.colours.muted_foreground).child(n)
                    }))
            }))
            .children(self.body)
    }
}

#[cfg(test)]
mod tests {
    use super::{Side::*, views};
    #[test]
    fn two_pages_open_from_a_cover() {
        let v = views(3, true, true);
        assert_eq!(v[0], (None, Some(Front)));
        assert_eq!(v[1], (Some(Inside), Some(Page(0))));
        assert_eq!(v[2], (Some(Page(1)), Some(Page(2))));
        assert_eq!(v.last(), Some(&(Some(Back), None)));
        assert_eq!(views(3, true, false).len(), 5);
        assert_eq!(views(2, false, true), [(Some(Page(0)), Some(Page(1)))]);
    }
}
