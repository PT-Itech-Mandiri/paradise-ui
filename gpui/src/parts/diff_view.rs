use super::base::figures;
use crate::{Button, ButtonSize, ButtonVariant, Segment, SegmentedControl, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, HighlightStyle, Hsla, Pixels, Role, SharedString, StyledText, Window, div, px};
use std::collections::BTreeSet;
use std::ops::Range;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Change {
    Same,
    Del,
    Add,
}
/// More changes than this, and the two are shown as all taken out and all put in: the search would cost too much.
const MOST: usize = 2000;
/// The shortest way from `a` to `b` (Myers), after the same start and end are taken off.
fn diff<'a>(a: &[&'a str], b: &[&'a str], most: usize) -> Vec<(Change, &'a str)> {
    let start = a.iter().zip(b).take_while(|(x, y)| x == y).count();
    let end = a[start..].iter().rev().zip(b[start..].iter().rev()).take_while(|(x, y)| x == y).count();
    let mut out: Vec<_> = a[..start].iter().map(|v| (Change::Same, *v)).collect();
    out.extend(middle(&a[start..a.len() - end], &b[start..b.len() - end], most));
    out.extend(a[a.len() - end..].iter().map(|v| (Change::Same, *v)));
    out
}
fn middle<'a>(a: &[&'a str], b: &[&'a str], most: usize) -> Vec<(Change, &'a str)> {
    let (n, m) = (a.len() as isize, b.len() as isize);
    let all = || a.iter().map(|v| (Change::Del, *v)).chain(b.iter().map(|v| (Change::Add, *v))).collect();
    if n == 0 || m == 0 {
        return all();
    }
    let max = (n + m).min(most as isize);
    let mut v = vec![0_isize; 2 * max as usize + 2];
    // What stood before each round, from diagonal -d to d.
    let mut trace: Vec<Vec<isize>> = vec![];
    for d in 0..=max {
        trace.push(v[(max - d) as usize..=(max + d) as usize].to_vec());
        for k in (-d..=d).step_by(2) {
            let at = |i: isize| v.get((max + i) as usize).copied().unwrap_or(0);
            let down = k == -d || (k != d && at(k - 1) < at(k + 1));
            let mut x = if down { at(k + 1) } else { at(k - 1) + 1 };
            while x < n && x - k < m && a[x as usize] == b[(x - k) as usize] {
                x += 1;
            }
            v[(max + k) as usize] = x;
            if x >= n && x - k >= m {
                return back(a, b, &trace);
            }
        }
    }
    all()
}
fn back<'a>(a: &[&'a str], b: &[&'a str], trace: &[Vec<isize>]) -> Vec<(Change, &'a str)> {
    let mut out = vec![];
    let (mut x, mut y) = (a.len() as isize, b.len() as isize);
    for d in (0..trace.len() as isize).rev() {
        let row = &trace[d as usize];
        let at = |i: isize| row.get((d + i) as usize).copied().unwrap_or(0);
        let k = x - y;
        let add = k == -d || (k != d && at(k - 1) < at(k + 1));
        let from = if d == 0 { 0 } else if add { at(k + 1) } else { at(k - 1) };
        let from_y = if d == 0 { 0 } else { from - if add { k + 1 } else { k - 1 } };
        while x > from && y > from_y && a[x as usize - 1] == b[y as usize - 1] {
            x -= 1;
            y -= 1;
            out.push((Change::Same, a[x as usize]));
        }
        if d == 0 {
            break;
        }
        if add {
            y -= 1;
            out.push((Change::Add, b[y as usize]));
        } else {
            x -= 1;
            out.push((Change::Del, a[x as usize]));
        }
        (x, y) = (from, from_y);
    }
    out.reverse();
    out
}
/// A line in words, runs of room and single signs.
fn words(line: &str) -> Vec<&str> {
    let kind = |c: char| if c.is_alphanumeric() || c == '_' { 0 } else if c.is_whitespace() { 1 } else { 2 };
    let (mut out, mut from, mut before) = (vec![], 0, None);
    for (i, c) in line.char_indices() {
        let now = kind(c);
        if before.is_some_and(|b| b != now || now == 2) {
            out.push(&line[from..i]);
            from = i;
        }
        before = Some(now);
    }
    if from < line.len() {
        out.push(&line[from..]);
    }
    out
}
/// Where two lines differ, as ranges of each. Nothing when they have too little in common for marks to help.
fn word_marks(before: &str, after: &str) -> Option<(Vec<Range<usize>>, Vec<Range<usize>>)> {
    let parts = diff(&words(before), &words(after), 500);
    let kept: usize = parts.iter().filter(|p| p.0 == Change::Same).map(|p| p.1.trim().len()).sum();
    let size = |s: &str| s.chars().filter(|c| !c.is_whitespace()).map(char::len_utf8).sum::<usize>();
    let size = size(before).max(size(after));
    if size == 0 || (kept as f32) < size as f32 * 0.3 {
        return None;
    }
    let side = |skip: Change| {
        let (mut marks, mut at): (Vec<Range<usize>>, usize) = (vec![], 0);
        for (change, value) in parts.iter().filter(|p| p.0 != skip) {
            let end = at + value.len();
            if *change != Change::Same {
                match marks.last_mut() {
                    Some(last) if last.end == at => last.end = end,
                    _ => marks.push(at..end),
                }
            }
            at = end;
        }
        marks
    };
    Some((side(Change::Add), side(Change::Del)))
}
#[derive(Clone, Debug, PartialEq)]
struct Line {
    change: Change,
    text: SharedString,
    old: Option<usize>,
    new: Option<usize>,
    marks: Vec<Range<usize>>,
}
fn split_lines(text: &str) -> Vec<&str> {
    if text.is_empty() { vec![] } else { super::code_block::lines_of(text) }
}
/// The lines of both texts in the order they are read, with their numbers and the words that changed.
fn diff_lines(before: &str, after: &str) -> Vec<Line> {
    let (mut old, mut new) = (0, 0);
    let mut lines: Vec<Line> = diff(&split_lines(before), &split_lines(after), MOST)
        .into_iter()
        .map(|(change, text)| {
            old += usize::from(change != Change::Add);
            new += usize::from(change != Change::Del);
            Line {
                change,
                text: text.replace('\t', "  ").into(),
                old: (change != Change::Add).then_some(old),
                new: (change != Change::Del).then_some(new),
                marks: vec![],
            }
        })
        .collect();
    // In each run of changes the first line taken out belongs to the first put in, and so on.
    let mut i = 0;
    while i < lines.len() {
        if lines[i].change == Change::Same {
            i += 1;
            continue;
        }
        let end = (i..lines.len()).find(|j| lines[*j].change == Change::Same).unwrap_or(lines.len());
        let of = |change| (i..end).filter(|j| lines[*j].change == change).collect::<Vec<_>>();
        for (gone, come) in of(Change::Del).into_iter().zip(of(Change::Add)) {
            if let Some((a, b)) = word_marks(&lines[gone].text, &lines[come].text) {
                (lines[gone].marks, lines[come].marks) = (a, b);
            }
        }
        i = end;
    }
    lines
}
type Row = (Option<usize>, Option<usize>);
/// Two lines beside each other: what was, and what is.
fn pairs(lines: &[Line]) -> Vec<Row> {
    let (mut rows, mut gone, mut come) = (vec![], vec![], vec![]);
    let flush = |rows: &mut Vec<Row>, gone: &mut Vec<usize>, come: &mut Vec<usize>| {
        for i in 0..gone.len().max(come.len()) {
            rows.push((gone.get(i).copied(), come.get(i).copied()));
        }
        gone.clear();
        come.clear();
    };
    for (i, line) in lines.iter().enumerate() {
        match line.change {
            Change::Del => gone.push(i),
            Change::Add => come.push(i),
            Change::Same => {
                flush(&mut rows, &mut gone, &mut come);
                rows.push((Some(i), Some(i)));
            }
        }
    }
    flush(&mut rows, &mut gone, &mut come);
    rows
}
#[derive(Clone, Copy, Debug, PartialEq)]
enum Part {
    Row(usize),
    /// Unchanged rows that are folded away: the first of them and how many.
    Fold(usize, usize),
}
/// What is shown: rows near a change, and folds where nothing happened, unless they are open.
fn folded(changed: &[bool], context: usize, open: &BTreeSet<usize>) -> Vec<Part> {
    let count = changed.len();
    let near = |i: usize| changed[i.saturating_sub(context)..(i + context + 1).min(count)].iter().any(|c| *c);
    let any = changed.iter().any(|c| *c);
    let (mut out, mut i) = (vec![], 0);
    while i < count {
        if !any || near(i) {
            out.push(Part::Row(i));
            i += 1;
            continue;
        }
        let end = (i..count).find(|j| near(*j)).unwrap_or(count);
        // A single line is shorter than the key that would show it.
        if open.contains(&i) || end - i < 2 {
            out.extend((i..end).map(Part::Row));
        } else {
            out.push(Part::Fold(i, end - i));
        }
        i = end;
    }
    out
}
#[derive(Default)]
struct Open {
    split: Option<bool>,
    folds: BTreeSet<usize>,
}
/// How one text became another, in one column or side by side. Lines that did not change are folded away when they are far
/// from a change.
#[derive(IntoElement)]
pub struct DiffView {
    id: ElementId,
    label: SharedString,
    before: SharedString,
    after: SharedString,
    split: bool,
    context: usize,
    max_height: Option<Pixels>,
}
impl DiffView {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        before: impl Into<SharedString>,
        after: impl Into<SharedString>,
    ) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            before: before.into(),
            after: after.into(),
            split: false,
            context: 3,
            max_height: None,
        }
    }
    /// Side by side from the start.
    pub fn split(mut self) -> Self {
        self.split = true;
        self
    }
    /// So many unchanged lines stay around a change.
    pub fn context(mut self, lines: usize) -> Self {
        self.context = lines;
        self
    }
    /// Higher than this and it scrolls.
    pub fn max_height(mut self, high: Pixels) -> Self {
        self.max_height = Some(high);
        self
    }
}
struct Inks {
    sign: &'static str,
    said: &'static str,
    ground: Option<Hsla>,
    mark: Hsla,
}
fn inks(change: Change, t: &Theme) -> Inks {
    let c = &t.colours;
    match change {
        Change::Same => Inks { sign: "", said: "", ground: None, mark: gpui::transparent_black() },
        Change::Del => {
            Inks { sign: "−", said: "Removed: ", ground: Some(c.destructive_soft), mark: c.destructive.opacity(0.24) }
        }
        Change::Add => Inks { sign: "+", said: "Added: ", ground: Some(c.success_soft), mark: c.success.opacity(0.24) },
    }
}
fn number(n: Option<usize>, t: &Theme) -> gpui::Div {
    figures(div())
        .flex_none()
        .w(px(40.))
        .px(px(8.))
        .text_right()
        .text_color(t.colours.muted_foreground)
        .children(n.map(|n| n.to_string()))
}
/// The sign and the words of one side.
fn cell(line: Option<&Line>, t: &Theme) -> gpui::Div {
    let one = div().flex().flex_1().min_w_0().items_stretch();
    let Some(line) = line else { return one.bg(t.colours.muted) };
    let inks = inks(line.change, t);
    let style = HighlightStyle { background_color: Some(inks.mark), ..Default::default() };
    let words = if line.text.is_empty() { SharedString::from(" ") } else { line.text.clone() };
    one.when_some(inks.ground, |d, g| d.bg(g))
        .child(div().flex_none().w(px(16.)).pl(px(4.)).font_weight(FontWeight::BOLD).child(inks.sign))
        .child(
            div()
                .flex_1()
                .min_w_0()
                .px(px(8.))
                .child(StyledText::new(words).with_highlights(line.marks.iter().map(|r| (r.clone(), style)))),
        )
}
impl RenderOnce for DiffView {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let state = window.use_keyed_state((self.id.clone(), "open"), cx, |_, _| Open::default());
        let split = state.read(cx).split.unwrap_or(self.split);
        let lines = diff_lines(&self.before, &self.after);
        let rows: Vec<Row> = if split {
            pairs(&lines)
        } else {
            (0..lines.len()).map(|i| (Some(i), None)).collect()
        };
        let changes = |i: Option<usize>| i.is_some_and(|i| lines[i].change != Change::Same);
        let changed: Vec<bool> = rows.iter().map(|r| changes(r.0) || changes(r.1)).collect();
        let added = lines.iter().filter(|l| l.change == Change::Add).count();
        let removed = lines.iter().filter(|l| l.change == Change::Del).count();
        let body: Vec<_> = folded(&changed, self.context, &state.read(cx).folds)
            .into_iter()
            .map(|part| match part {
                Part::Fold(first, count) => {
                    let state = state.clone();
                    let words = format!("Show {count} unchanged lines");
                    div()
                        .flex()
                        .flex_none()
                        .justify_center()
                        .border_t_1()
                        .border_b_1()
                        .border_color(c.border)
                        .bg(c.muted)
                        .child(
                            Button::new((self.id.clone(), words.clone()), words)
                                .variant(ButtonVariant::Ghost)
                                .size(ButtonSize::Small)
                                .on_click(move |_, _, cx| {
                                    state.update(cx, |o, cx| {
                                        o.folds.insert(first);
                                        cx.notify();
                                    })
                                }),
                        )
                        .into_any_element()
                }
                Part::Row(i) => {
                    let (left, right) = rows[i];
                    let (left, right) = (left.map(|i| &lines[i]), right.map(|i| &lines[i]));
                    let told = left.or(right).map_or(String::new(), |l| format!("{}{}", inks(l.change, &t).said, l.text));
                    let row = div().id(("line", i)).aria_label(SharedString::from(told)).flex().flex_none().items_stretch();
                    if split {
                        row.child(number(left.and_then(|l| l.old), &t))
                            .child(cell(left, &t))
                            .child(number(right.and_then(|l| l.new), &t).border_l_1().border_color(c.border))
                            .child(cell(right, &t))
                    } else {
                        row.child(number(left.and_then(|l| l.old), &t))
                            .child(number(left.and_then(|l| l.new), &t))
                            .child(cell(left, &t))
                    }
                    .into_any_element()
                }
            })
            .collect();
        let layout = {
            let state = state.clone();
            SegmentedControl::new((self.id.clone(), "layout"), "Layout", if split { "split" } else { "unified" })
                .small()
                .segment(Segment::new("unified", "Unified"))
                .segment(Segment::new("split", "Split"))
                .on_change(move |to, _, cx| {
                    let split = to.as_ref() == "split";
                    state.update(cx, |o, cx| {
                        o.split = Some(split);
                        o.folds.clear();
                        cx.notify();
                    })
                })
        };
        let head = div()
            .flex()
            .flex_wrap()
            .items_center()
            .gap_x(px(12.))
            .gap_y(px(4.))
            .py(px(4.))
            .pr(px(6.))
            .pl(px(12.))
            .border_b_1()
            .border_color(c.border)
            .text_size(m.fs_small)
            .child(div().flex_1().min_w(px(160.)).truncate().font_weight(FontWeight::SEMIBOLD).child(self.label.clone()))
            .child(figures(div().text_color(c.muted_foreground)).child(if added + removed > 0 {
                format!("{added} added, {removed} removed")
            } else {
                "No differences".into()
            }))
            .child(layout);
        div()
            .flex()
            .flex_col()
            .w_full()
            .min_w_0()
            .overflow_hidden()
            .rounded(s.r_field)
            .border_1()
            .border_color(c.edge)
            .bg(c.card)
            .text_color(c.card_foreground)
            .child(head)
            .child(
                div()
                    .id((self.id.clone(), "lines"))
                    .role(Role::Group)
                    .aria_label(self.label)
                    .flex()
                    .flex_col()
                    .min_h_0()
                    .when_some(self.max_height, |d, h| d.max_h(h))
                    .overflow_y_scroll()
                    .font_family(t.fonts.mono.clone())
                    .text_size(m.fs_small)
                    .line_height(m.fs_small * 1.625)
                    .children(body),
            )
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn the_shortest_way_from_one_to_the_other() {
        let lines = diff_lines("a\nb\nc\n", "a\nx\nc\nd\n");
        let seen: Vec<_> = lines.iter().map(|l| (l.change, l.text.as_ref(), l.old, l.new)).collect();
        use Change::{Add, Del, Same};
        assert_eq!(seen, [
            (Same, "a", Some(1), Some(1)),
            (Del, "b", Some(2), None),
            (Add, "x", None, Some(2)),
            (Same, "c", Some(3), Some(3)),
            (Add, "d", None, Some(4)),
        ]);
        assert_eq!(pairs(&lines), [(Some(0), Some(0)), (Some(1), Some(2)), (Some(3), Some(3)), (None, Some(4))]);
        let far: Vec<bool> = (0..10).map(|i| i == 8).collect();
        assert_eq!(folded(&far, 2, &BTreeSet::new())[0], Part::Fold(0, 6));
        assert_eq!(folded(&far, 2, &BTreeSet::from([0])).len(), 10);
    }
    #[test]
    fn only_the_words_that_changed_are_marked() {
        let (a, b) = word_marks("sum += row.count;", "sum += row.count ?? 0;").expect("much in common");
        assert!(a.is_empty());
        assert_eq!(b, vec![std::ops::Range { start: 16, end: 21 }]);
        assert_eq!(word_marks("one two three", "four five six"), None);
    }
}
