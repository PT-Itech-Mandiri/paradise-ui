use super::button::{Button, ButtonSize, ButtonVariant, IconButton};
use super::select::{Choice, Select};
use crate::skin::Skin as _;
use crate::theme::visible;
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, Bounds, Edges, ElementId, FocusHandle, FontFeatures, Pixels, Role, SharedString, Window, div, px};
use gpui_base::{ElementExt as _, transition};
use std::ops::Range;
use std::rc::Rc;
use std::sync::Arc;

/// Under this width of the window only the page you are on is shown, as on a phone.
const NARROW: Pixels = px(640.);

/// How many pages there are. Without anything to show there is still the first one.
fn pages_of(total: usize, size: usize) -> usize {
    total.div_ceil(size.max(1)).max(1)
}
/// The rows that stand on a page, counted from 0. Pages count from 1, and one past the last is the last.
///
/// ```
/// assert_eq!(paradise_gpui::page_rows(3, 47, 20), 40..47);
/// ```
pub fn page_rows(page: usize, total: usize, size: usize) -> Range<usize> {
    let first = (page.clamp(1, pages_of(total, size)) - 1) * size.max(1);
    first..(first + size.max(1)).min(total)
}
/// First, last, and those beside the current page; `None` is a gap. Always as many places, so the arrows stay under the mouse.
fn page_list(page: usize, pages: usize) -> Vec<Option<usize>> {
    let all = |r: std::ops::RangeInclusive<usize>| r.map(Some).collect::<Vec<_>>();
    if pages <= 7 {
        return all(1..=pages);
    }
    if page <= 4 {
        return [all(1..=5), vec![None, Some(pages)]].concat();
    }
    if page + 3 >= pages {
        return [vec![Some(1), None], all(pages - 4..=pages)].concat();
    }
    [vec![Some(1), None], all(page - 1..=page + 1), vec![None, Some(pages)]].concat()
}
/// 1204 is 1,204.
fn thousands(n: usize) -> String {
    let n = n.to_string();
    let mut out = String::new();
    for (i, digit) in n.chars().enumerate() {
        if i > 0 && (n.len() - i).is_multiple_of(3) {
            out.push(',');
        }
        out.push(digit);
    }
    out
}
type Then = Rc<dyn Fn(usize, &mut Window, &mut App)>;

/// Numbered pages for a list: which rows are shown, the pages with a gap, and the way back and on. You keep the page, and
/// [`page_rows`] says which rows stand on it. Tab goes from button to button, left and right too, home and end to the ends.
/// A [`crate::Table`] takes one with `.pages()` and puts it under its rows.
#[derive(IntoElement)]
pub struct Pagination {
    id: ElementId,
    page: usize,
    total: usize,
    size: usize,
    sizes: Vec<usize>,
    noun: SharedString,
    on_page: Option<Then>,
    on_size: Option<Then>,
}
impl Pagination {
    /// The page, counted from 1, how many rows there are in all, and how many stand on a page.
    pub fn new(id: impl Into<ElementId>, page: usize, total: usize, size: usize) -> Self {
        Self {
            id: id.into(),
            page: page.clamp(1, pages_of(total, size)),
            total,
            size: size.max(1),
            sizes: vec![10, 25, 50],
            noun: "rows".into(),
            on_page: None,
            on_size: None,
        }
    }
    /// What is counted, in the plural: "orders".
    pub fn noun(mut self, noun: impl Into<SharedString>) -> Self {
        self.noun = noun.into();
        self
    }
    /// How many may stand on a page, for [`Pagination::on_size`].
    pub fn sizes(mut self, sizes: impl IntoIterator<Item = usize>) -> Self {
        self.sizes = sizes.into_iter().collect();
        self
    }
    pub fn on_page(mut self, then: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_page = Some(Rc::new(then));
        self
    }
    /// With this there is a field for how many stand on a page. Go back to page 1 when it changes.
    pub fn on_size(mut self, then: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_size = Some(Rc::new(then));
        self
    }
    fn words(&self) -> String {
        let rows = page_rows(self.page, self.total, self.size);
        if self.total == 0 {
            return format!("No {}", self.noun);
        }
        let noun = if self.total == 1 { self.noun.strip_suffix('s').unwrap_or(&self.noun) } else { &self.noun };
        format!("{}–{} of {} {noun}", thousands(rows.start + 1), thousands(rows.end), thousands(self.total))
    }
}
/// Where the row of buttons and the current page were drawn last, so the mark knows where to go.
#[derive(Default)]
struct Places {
    row: Bounds<Pixels>,
    now: Bounds<Pixels>,
}
impl RenderOnce for Pagination {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let (page, pages) = (self.page, pages_of(self.total, self.size));
        let narrow = window.viewport_size().width < NARROW;
        let words = self.words();

        let sizes = self.on_size.clone().filter(|_| !narrow).map(|then| {
            let mut sizes = self.sizes.clone();
            sizes.push(self.size);
            sizes.sort_unstable();
            sizes.dedup();
            let select = Select::new((self.id.clone(), "size"), format!("{} on a page", self.noun))
                .small()
                .chosen(self.size.to_string())
                .on_change(move |size, window, cx| {
                    if let Ok(size) = size.parse() {
                        then(size, window, cx)
                    }
                });
            let choices = sizes.iter().map(|n| Choice::new(n.to_string(), format!("{n} / page")));
            div().w(px(120.)).text_color(c.foreground).child(choices.fold(select, Select::choice))
        });

        // What can be pressed, from left to right: the way back, the numbers and the way on.
        let shown: Vec<_> = if narrow { vec![Some(page)] } else { page_list(page, pages) };
        let mut focus = |what: ElementId| -> FocusHandle {
            let key = (self.id.clone(), SharedString::from(format!("{what} focus")));
            window.use_keyed_state(key, cx, |_, cx| cx.focus_handle()).read(cx).clone()
        };
        let (back, on) = (focus("back".into()), focus("on".into()));
        let numbers: Vec<_> = shown.iter().map(|n| n.map(|n| focus(n.into()))).collect();
        let stops: Vec<FocusHandle> = (page > 1)
            .then(|| back.clone())
            .into_iter()
            .chain(numbers.iter().flatten().cloned())
            .chain((page < pages).then(|| on.clone()))
            .collect();

        let places = window.use_keyed_state((self.id.clone(), "places"), cx, |_, _| Places::default());
        let (width, line) = visible(s.bw_control, c.edge);
        let mark = {
            let (row, now) = (places.read(cx).row, places.read(cx).now);
            (now.size.width > px(0.)).then(|| {
                let left = transition((self.id.clone(), "mark"), now.left() - row.left(), t.mark(), window, cx);
                let wide = transition((self.id.clone(), "wide"), now.size.width, t.mark(), window, cx);
                div()
                    .absolute()
                    .top_0()
                    .left(left)
                    .w(wide)
                    .h(m.h_sm)
                    .plate(&Edges::all(width), line, s.r_control, c.secondary)
            })
        };
        let measure = |now: bool| {
            let places = places.clone();
            move |b: Bounds<Pixels>, window: &mut Window, cx: &mut App| {
                let moved = places.update(cx, |p, _| std::mem::replace(if now { &mut p.now } else { &mut p.row }, b) != b);
                if moved {
                    let places = places.clone();
                    window.on_next_frame(move |_, cx| places.update(cx, |_, cx| cx.notify()));
                }
            }
        };
        let go = |to: usize| {
            let then = self.on_page.clone();
            move |_: &gpui::ClickEvent, window: &mut Window, cx: &mut App| {
                if let Some(then) = &then {
                    then(to, window, cx)
                }
            }
        };
        let arrow = |id: &'static str, icon, label: &'static str, focus: &FocusHandle| {
            IconButton::new((self.id.clone(), id), icon, label).size(ButtonSize::Small).focus(focus)
        };
        let row: Vec<_> = shown
            .iter()
            .zip(&numbers)
            .map(|(n, focus)| {
                let (Some(n), Some(focus)) = (*n, focus) else {
                    return div().w(m.h_sm).text_center().child("…").into_any_element();
                };
                let button = Button::new((self.id.clone(), SharedString::from(n.to_string())), n.to_string())
                    .variant(ButtonVariant::Ghost)
                    .size(ButtonSize::Small)
                    .focus(focus)
                    .number(n == page)
                    .on_click(go(n));
                // Only the current one is measured, for the mark under it.
                div().flex_none().child(button).when(n == page, |d| d.on_prepaint(measure(true))).into_any_element()
            })
            .collect();
        let keys = move |e: &gpui::KeyDownEvent, window: &mut Window, cx: &mut App| {
            if e.keystroke.modifiers.modified() || stops.is_empty() {
                return;
            }
            let (at, last) = (stops.iter().position(|one| one.is_focused(window)), stops.len() - 1);
            let to = match (e.keystroke.key.as_str(), at) {
                ("home", _) => 0,
                ("end", _) => last,
                ("left", Some(at)) => at.saturating_sub(1),
                ("right", Some(at)) => (at + 1).min(last),
                // The way back has just become too short and the keys are still on its arrow.
                ("right", None) => 0,
                ("left", None) => last,
                _ => return,
            };
            stops[to].focus(window, cx);
            cx.stop_propagation();
        };
        div()
            .id(self.id.clone())
            .flex()
            .flex_wrap()
            .items_center()
            .justify_between()
            .gap_x(px(16.))
            .gap_y(px(8.))
            .w_full()
            .text_size(m.fs_small)
            .text_color(c.muted_foreground)
            .font_features(FontFeatures(Arc::new(vec![("tnum".into(), 1)])))
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(12.))
                    .child(div().id("shown").role(Role::Status).aria_label(words.clone()).whitespace_nowrap().child(words))
                    .children(sizes),
            )
            .child(
                div()
                    .id("pages")
                    .role(Role::Navigation)
                    .aria_label("Pages")
                    .on_key_down(keys)
                    .relative()
                    .flex()
                    .flex_none()
                    .items_center()
                    .gap(px(4.))
                    .children(mark)
                    .child(
                        arrow("back", Icon::ChevronLeft, "Previous page", &back)
                            .disabled(page <= 1)
                            .on_click(go(page.max(2) - 1)),
                    )
                    .children(row)
                    .when(narrow, |d| d.child(div().px(px(4.)).child(format!("of {pages}"))))
                    .child(arrow("on", Icon::ChevronRight, "Next page", &on).disabled(page >= pages).on_click(go(page + 1)))
                    .on_prepaint(measure(false)),
            )
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn as_many_places_on_every_page() {
        let (n, gap) = (|n: &[usize]| n.iter().copied().map(Some).collect::<Vec<_>>(), vec![None]);
        assert_eq!(page_list(1, 1), n(&[1]));
        assert_eq!(page_list(4, 7), n(&[1, 2, 3, 4, 5, 6, 7]));
        assert_eq!(page_list(4, 12), [n(&[1, 2, 3, 4, 5]), gap.clone(), n(&[12])].concat());
        assert_eq!(page_list(5, 12), [n(&[1]), gap.clone(), n(&[4, 5, 6]), gap.clone(), n(&[12])].concat());
        assert_eq!(page_list(8, 12), [n(&[1]), gap.clone(), n(&[7, 8, 9]), gap.clone(), n(&[12])].concat());
        assert_eq!(page_list(9, 12), [n(&[1]), gap, n(&[8, 9, 10, 11, 12])].concat());
        assert!((1..=40).all(|page| page_list(page, 40).len() == 7 && page_list(page, 40).contains(&Some(page))));
    }
    #[test]
    fn every_row_stands_on_one_page() {
        assert_eq!(page_rows(1, 0, 10), 0..0);
        assert_eq!(page_rows(9, 47, 10), 40..47);
        assert_eq!(page_rows(0, 47, 10), 0..10);
        let all: Vec<_> = (1..=5).flat_map(|page| page_rows(page, 47, 10)).collect();
        assert_eq!(all, (0..47).collect::<Vec<_>>());
    }
    #[test]
    fn it_says_what_is_shown() {
        let words = |page, total, size| Pagination::new("p", page, total, size).noun("orders").words();
        assert_eq!(words(1, 0, 10), "No orders");
        assert_eq!(words(1, 1, 10), "1–1 of 1 order");
        assert_eq!(words(121, 1204, 10), "1,201–1,204 of 1,204 orders");
        assert_eq!(words(1, 1_000_000, 50), "1–50 of 1,000,000 orders");
    }
}
