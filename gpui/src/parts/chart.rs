use super::base::figures;
use crate::Theme;
use gpui::prelude::*;
use gpui::{
    AnyElement, App, Bounds, ElementId, FontWeight, Hsla, MouseMoveEvent, PathBuilder, Pixels, Point, Role,
    SharedString, Window, canvas, div, point, px, relative,
};
use gpui_base::ElementExt as _;
use std::rc::Rc;

type Format = Rc<dyn Fn(f64) -> SharedString>;
/// 12400.5 as "12,400.5".
pub fn plain_number(n: f64) -> String {
    let text = format!("{}", (n * 1000.).round() / 1000.);
    let (sign, rest) = text.strip_prefix('-').map_or(("", text.as_str()), |r| ("-", r));
    let (whole, part) = rest.split_once('.').map_or((rest, None), |(w, p)| (w, Some(p)));
    let mut out = String::from(sign);
    for (i, digit) in whole.chars().enumerate() {
        if i > 0 && (whole.len() - i).is_multiple_of(3) {
            out.push(',');
        }
        out.push(digit);
    }
    if let Some(part) = part {
        out.push('.');
        out.push_str(part);
    }
    out
}
fn format() -> Format {
    Rc::new(|n| plain_number(n).into())
}
/// Five round numbers from zero to at least `most`.
fn ticks(most: f64) -> [f64; 5] {
    let rough = if most > 0. { most / 4. } else { 1. };
    let unit = 10_f64.powf(rough.log10().floor());
    let step = [1., 2., 2.5, 5., 10.].into_iter().map(|n| n * unit).find(|s| *s >= rough * 0.999).unwrap_or(rough);
    [0., 1., 2., 3., 4.].map(|i| i * step)
}
fn colour_of(given: Option<Hsla>, i: usize, t: &Theme) -> Hsla {
    let c = &t.colours;
    given.unwrap_or([c.chart_1, c.chart_2, c.chart_3, c.chart_4, c.chart_5][i % 5])
}
/// One row of numbers of a [`Chart`].
pub struct Series {
    label: SharedString,
    values: Vec<f64>,
    colour: Option<Hsla>,
}
impl Series {
    pub fn new(label: impl Into<SharedString>, values: impl IntoIterator<Item = f64>) -> Self {
        Self { label: label.into(), values: values.into_iter().collect(), colour: None }
    }
    /// A colour of the theme. Without it they go in order.
    pub fn colour(mut self, colour: Hsla) -> Self {
        self.colour = Some(colour);
        self
    }
}
#[derive(Clone, Copy, PartialEq)]
enum Kind {
    Bars,
    Lines,
    Areas,
}
fn mark(colour: Hsla, square: bool) -> gpui::Div {
    let one = div().flex_none().bg(colour);
    if square { one.size(px(10.)).rounded(px(2.)) } else { one.w(px(14.)).h(px(2.)).rounded_full() }
}
/// The box under the mouse.
fn tip(title: Option<SharedString>, lines: Vec<(Hsla, SharedString, SharedString)>, t: &Theme) -> gpui::Div {
    let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
    div()
        .absolute()
        .min_w(px(144.))
        .px(px(12.))
        .py(px(8.))
        .rounded(s.r_pop.min(px(10.)))
        .border_1()
        .border_color(c.edge)
        .bg(c.popover)
        .text_color(c.popover_foreground)
        .text_size(m.fs_small)
        .shadow(s.sh_pop.clone())
        .children(title.map(|title| div().mb(px(4.)).font_weight(FontWeight::SEMIBOLD).child(title)))
        .children(lines.into_iter().map(|(colour, name, value)| {
            div()
                .flex()
                .items_center()
                .gap(px(8.))
                .child(div().size(px(8.)).rounded(px(2.)).bg(colour))
                .child(div().text_color(c.muted_foreground).child(name))
                .child(figures(div()).ml_auto().pl(px(12.)).font_weight(FontWeight::SEMIBOLD).child(value))
        }))
}
/// The tangents of a curve through the points that never goes past them.
fn slopes(points: &[(f32, f32)]) -> Vec<f32> {
    let n = points.len();
    if n < 2 {
        return vec![0.; n];
    }
    let rise: Vec<f32> = points.windows(2).map(|p| (p[1].1 - p[0].1) / (p[1].0 - p[0].0).max(0.001)).collect();
    (0..n)
        .map(|i| {
            if i == 0 {
                return rise[0];
            }
            if i == n - 1 {
                return rise[n - 2];
            }
            let (a, b) = (rise[i - 1], rise[i]);
            if a * b <= 0. { 0. } else { (a + b) / 2. * (3. * a.abs().min(b.abs()) / ((a + b) / 2.).abs()).min(1.) }
        })
        .collect()
}
fn curve(path: &mut PathBuilder, points: &[(f32, f32)], origin: Point<Pixels>) {
    let at = |x: f32, y: f32| point(origin.x + px(x), origin.y + px(y));
    let slopes = slopes(points);
    for i in 1..points.len() {
        let ((x0, y0), (x1, y1)) = (points[i - 1], points[i]);
        let third = (x1 - x0) / 3.;
        path.cubic_bezier_to(at(x1, y1), at(x0 + third, y0 + slopes[i - 1] * third), at(x1 - third, y1 - slopes[i] * third));
    }
}
fn stroke(width: f32) -> PathBuilder {
    PathBuilder::stroke(px(width))
}
#[derive(Default)]
struct Pointed {
    at: Option<usize>,
    room: Bounds<Pixels>,
}
/// Bars, lines or areas over the same places, from zero.
#[derive(IntoElement)]
pub struct Chart {
    id: ElementId,
    label: SharedString,
    kind: Kind,
    places: Vec<SharedString>,
    series: Vec<Series>,
    stacked: bool,
    height: Pixels,
    legend: Option<bool>,
    format: Format,
}
impl Chart {
    fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, kind: Kind) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            kind,
            places: vec![],
            series: vec![],
            stacked: false,
            height: px(240.),
            legend: None,
            format: format(),
        }
    }
    /// `label` says what the chart tells, for those who do not see it.
    pub fn bars(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self::new(id, label, Kind::Bars)
    }
    pub fn lines(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self::new(id, label, Kind::Lines)
    }
    pub fn areas(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self::new(id, label, Kind::Areas)
    }
    /// What stands under the chart, one for each number of a series.
    pub fn places(mut self, places: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.places = places.into_iter().map(Into::into).collect();
        self
    }
    pub fn series(mut self, series: Series) -> Self {
        self.series.push(series);
        self
    }
    /// Bars of one place stand on each other.
    pub fn stacked(mut self) -> Self {
        self.stacked = true;
        self
    }
    pub fn height(mut self, height: Pixels) -> Self {
        self.height = height;
        self
    }
    /// A line that says which colour is which. It is there by itself when there are several series.
    pub fn legend(mut self, legend: bool) -> Self {
        self.legend = Some(legend);
        self
    }
    pub fn format(mut self, format: impl Fn(f64) -> SharedString + 'static) -> Self {
        self.format = Rc::new(format);
        self
    }
    /// The numbers in words, for a screen reader.
    fn told(&self) -> String {
        let mut out = self.label.to_string();
        for (i, place) in self.places.iter().enumerate() {
            out.push_str(&format!(". {place}:"));
            for s in &self.series {
                out.push_str(&format!(" {} {}", s.label, (self.format)(s.values.get(i).copied().unwrap_or(0.))));
            }
        }
        out
    }
}
impl RenderOnce for Chart {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let told = self.told();
        let state = window.use_keyed_state((self.id.clone(), "pointed"), cx, |_, _| Pointed::default());
        let (pointed, room) = {
            let s = state.read(cx);
            (s.at, s.room)
        };
        let count = self.places.len();
        let stacked = self.stacked && self.kind == Kind::Bars;
        let most = (0..count).fold(0_f64, |most, i| {
            let values = self.series.iter().map(|s| s.values.get(i).copied().unwrap_or(0.));
            most.max(if stacked { values.sum() } else { values.fold(0., f64::max) })
        });
        let ticks = ticks(most);
        let top = ticks[4];
        let format = self.format.clone();
        let wide_label = ticks.iter().map(|n| format(*n).chars().count()).max().unwrap_or(1);
        let side = px((wide_label as f32 * 7. + 10.).max(28.));
        let letters = px(22.);
        let plot = self.height - letters - px(6.);
        let series: Rc<Vec<(SharedString, Vec<f64>, Hsla)>> = Rc::new(
            self.series
                .into_iter()
                .enumerate()
                .map(|(i, s)| (s.label, s.values, colour_of(s.colour, i, &t)))
                .collect(),
        );
        let legend = self.legend.unwrap_or(series.len() > 1).then(|| {
            div().flex().flex_wrap().gap_x(px(16.)).gap_y(px(4.)).text_color(c.muted_foreground).children(series.iter().map(
                |(label, _, colour)| {
                    div().flex().items_center().gap(px(6.)).child(mark(*colour, self.kind != Kind::Lines)).child(label.clone())
                },
            ))
        });
        let kind = self.kind;
        let y_of = move |v: f64| f32::from(plot) * (1. - (v / top).clamp(0., 1.) as f32);
        let x_of = move |i: usize, w: f32| {
            if count < 2 { w / 2. } else { w * i as f32 / (count - 1) as f32 }
        };
        let grid = c.foreground.opacity(0.13);
        let (axis, card, cursor, over) = (c.input, c.card, c.input, c.accent);
        let drawn = series.clone();
        let picture = canvas(
            |_, _, _| {},
            move |b, _, window, _| {
                let w = f32::from(b.size.width);
                let o = b.origin;
                for tick in ticks {
                    let y = o.y + px(y_of(tick)).min(plot - px(1.));
                    let colour = if tick == 0. { axis } else { grid };
                    window.paint_quad(gpui::fill(Bounds::new(point(o.x, y), gpui::size(b.size.width, px(1.))), colour));
                }
                if count == 0 {
                    return;
                }
                if kind == Kind::Bars {
                    let band = w / count as f32;
                    if let Some(i) = pointed {
                        let from = point(o.x + px(band * i as f32), o.y);
                        window.paint_quad(gpui::fill(Bounds::new(from, gpui::size(px(band), plot)), over));
                    }
                    let group = band * 0.72;
                    let n = if stacked { 1 } else { drawn.len().max(1) };
                    let one = ((group - 2. * (n - 1) as f32) / n as f32).min(36.);
                    let all = one * n as f32 + 2. * (n - 1) as f32;
                    for i in 0..count {
                        let mut under = 0.;
                        for (k, (_, values, colour)) in drawn.iter().enumerate() {
                            let v = values.get(i).copied().unwrap_or(0.);
                            let x = band * i as f32 + (band - all) / 2. + if stacked { 0. } else { k as f32 * (one + 2.) };
                            let from = if stacked { under } else { 0. };
                            let (high, low) = (y_of(from + v), y_of(from));
                            under += v;
                            let bounds = Bounds::new(point(o.x + px(x), o.y + px(high)), gpui::size(px(one), px(low - high)));
                            let mut quad = gpui::fill(bounds, *colour);
                            if !stacked || k + 1 == drawn.len() {
                                let round = px(3.).min(px((low - high) / 2.));
                                quad.corner_radii.top_left = round;
                                quad.corner_radii.top_right = round;
                            }
                            if stacked {
                                quad.border_widths.top = px(1.5);
                                quad.border_color = card;
                            }
                            window.paint_quad(quad);
                        }
                    }
                    return;
                }
                if let Some(i) = pointed {
                    let x = o.x + px(x_of(i, w)).min(b.size.width - px(1.));
                    window.paint_quad(gpui::fill(Bounds::new(point(x, o.y), gpui::size(px(1.), plot)), cursor));
                }
                for (_, values, colour) in drawn.iter() {
                    let points: Vec<(f32, f32)> =
                        (0..count).map(|i| (x_of(i, w), y_of(values.get(i).copied().unwrap_or(0.)))).collect();
                    let first = point(o.x + px(points[0].0), o.y + px(points[0].1));
                    if kind == Kind::Areas {
                        let mut path = PathBuilder::fill();
                        path.move_to(first);
                        curve(&mut path, &points, o);
                        path.line_to(point(o.x + px(points[count - 1].0), o.y + plot));
                        path.line_to(point(first.x, o.y + plot));
                        path.close();
                        if let Ok(path) = path.build() {
                            window.paint_path(path, colour.opacity(0.16));
                        }
                    }
                    let mut path = stroke(2.25);
                    path.move_to(first);
                    curve(&mut path, &points, o);
                    if let Ok(path) = path.build() {
                        window.paint_path(path, *colour);
                    }
                    if let Some(i) = pointed {
                        let at = point(o.x + px(points[i].0 - 4.5), o.y + px(points[i].1 - 4.5));
                        let mut dot = gpui::fill(Bounds::new(at, gpui::size(px(9.), px(9.))), *colour);
                        dot.corner_radii = gpui::Corners::all(px(4.5));
                        dot.border_widths = gpui::Edges::all(px(2.));
                        dot.border_color = card;
                        window.paint_quad(dot);
                    }
                }
            },
        )
        .w_full()
        .h(plot);
        let under = div().relative().h(letters).w_full().children(self.places.iter().enumerate().map(|(i, place)| {
            let one = div().absolute().top(px(8.)).w(px(64.)).ml(px(-32.)).text_center().child(place.clone());
            let share = match kind {
                Kind::Bars => (i as f32 + 0.5) / count as f32,
                _ if count > 1 => i as f32 / (count - 1) as f32,
                _ => 0.5,
            };
            // The first and last of a line stand inside its ends.
            match (kind, i) {
                (Kind::Bars, _) => one.left(relative(share)),
                (_, 0) => one.left_0().ml_0().text_left(),
                (_, i) if i + 1 == count => one.left_auto().right_0().ml_0().text_right(),
                _ => one.left(relative(share)),
            }
        }));
        let box_of = pointed.filter(|i| *i < count && room.size.width > px(0.)).map(|i| {
            let w = f32::from(room.size.width);
            let x = match kind {
                Kind::Bars => w * (i as f32 + 0.5) / count as f32,
                _ => x_of(i, w),
            };
            let lines = series
                .iter()
                .map(|(label, values, colour)| (*colour, label.clone(), format(values.get(i).copied().unwrap_or(0.))))
                .collect();
            let one = tip(Some(self.places[i].clone()), lines, &t).top(px(8.));
            if x < w / 2. { one.left(px(x + 12.)) } else { one.right(px(w - x + 12.)) }
        });
        let leave = state.clone();
        let follow = state.clone();
        let area = div()
            .id((self.id.clone(), "plot"))
            .relative()
            .flex_1()
            .min_w_0()
            .flex()
            .flex_col()
            .child(picture)
            .child(under)
            .children(box_of)
            .on_prepaint(move |b, _, cx| state.update(cx, |s, _| s.room = b))
            .on_mouse_move(move |e: &MouseMoveEvent, _, cx| {
                follow.update(cx, |s, cx| {
                    if count == 0 || s.room.size.width <= px(0.) {
                        return;
                    }
                    let share = (e.position.x - s.room.left()) / s.room.size.width;
                    let at = match kind {
                        Kind::Bars => (share * count as f32).floor(),
                        _ => (share * (count - 1) as f32).round(),
                    };
                    let at = Some((at.max(0.) as usize).min(count - 1));
                    if s.at != at {
                        s.at = at;
                        cx.notify();
                    }
                })
            })
            .on_hover(move |is, _, cx| {
                if !*is {
                    leave.update(cx, |s, cx| {
                        s.at = None;
                        cx.notify();
                    })
                }
            });
        let numbers = div().relative().flex_none().w(side).h(plot).children(ticks.map(|tick| {
            figures(div())
                .absolute()
                .right(px(6.))
                .top(px(y_of(tick) - 7.))
                .line_height(px(14.))
                .child(format(tick))
        }));
        div()
            .id(self.id)
            .role(Role::Figure)
            .aria_label(SharedString::from(told))
            .flex()
            .flex_col()
            .gap(px(12.))
            .w_full()
            .min_w_0()
            .text_size(m.fs_small)
            .children(legend)
            .child(
                div().flex().items_start().pt(px(6.)).h(self.height).text_color(c.muted_foreground).child(numbers).child(area),
            )
    }
}
/// A ring piece between two shares of the whole, from the top, clockwise.
fn piece(middle: Point<Pixels>, inner: f32, outer: f32, from: f32, to: f32) -> Vec<Point<Pixels>> {
    let steps = (((to - from) * 120.).ceil() as usize).max(2);
    let at = |share: f32, r: f32| {
        let angle = share * std::f32::consts::TAU;
        point(middle.x + px(r * angle.sin()), middle.y - px(r * angle.cos()))
    };
    let turn = |i: usize| from + (to - from) * i as f32 / steps as f32;
    (0..=steps).map(|i| at(turn(i), outer)).chain((0..=steps).rev().map(|i| at(turn(i), inner))).collect()
}
struct Slice {
    label: SharedString,
    value: f64,
    colour: Option<Hsla>,
}
/// Parts of a whole, up to five. The numbers stand beside it, since nobody can read an angle.
#[derive(IntoElement)]
pub struct DonutChart {
    id: ElementId,
    label: SharedString,
    parts: Vec<Slice>,
    total: Option<SharedString>,
    total_label: Option<SharedString>,
    format: Format,
}
impl DonutChart {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), parts: vec![], total: None, total_label: None, format: format() }
    }
    pub fn part(mut self, label: impl Into<SharedString>, value: f64) -> Self {
        self.parts.push(Slice { label: label.into(), value: value.max(0.), colour: None });
        self
    }
    pub fn coloured(mut self, label: impl Into<SharedString>, value: f64, colour: Hsla) -> Self {
        self.parts.push(Slice { label: label.into(), value: value.max(0.), colour: Some(colour) });
        self
    }
    /// What stands in the middle instead of the sum.
    pub fn total(mut self, total: impl Into<SharedString>) -> Self {
        self.total = Some(total.into());
        self
    }
    pub fn total_label(mut self, label: impl Into<SharedString>) -> Self {
        self.total_label = Some(label.into());
        self
    }
    pub fn format(mut self, format: impl Fn(f64) -> SharedString + 'static) -> Self {
        self.format = Rc::new(format);
        self
    }
}
impl RenderOnce for DonutChart {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let sum: f64 = self.parts.iter().map(|p| p.value).sum();
        let all = if sum > 0. { sum } else { 1. };
        let slices: Vec<(f32, Hsla)> = self
            .parts
            .iter()
            .enumerate()
            .map(|(i, p)| ((p.value / all) as f32, colour_of(p.colour, i, &t)))
            .collect();
        let card = c.card;
        let ring = canvas(
            |_, _, _| {},
            move |b, _, window, _| {
                let middle = b.center();
                let mut from = 0.;
                for (share, colour) in slices.iter().filter(|s| s.0 > 0.) {
                    let points = piece(middle, 52., 78., from, from + share);
                    from += share;
                    let mut path = PathBuilder::fill();
                    path.add_polygon(&points, true);
                    if let Ok(path) = path.build() {
                        window.paint_path(path, *colour);
                    }
                    let mut edge = stroke(2.5);
                    edge.add_polygon(&points, true);
                    if let Ok(edge) = edge.build() {
                        window.paint_path(edge, card);
                    }
                }
            },
        )
        .absolute()
        .inset_0();
        let middle = div()
            .absolute()
            .inset_0()
            .flex()
            .flex_col()
            .items_center()
            .justify_center()
            .child(
                figures(div())
                    .text_size(px(20.))
                    .line_height(px(25.))
                    .font_family(t.fonts.heading.clone())
                    .font_weight(FontWeight(t.shape.w_title))
                    .child(self.total.unwrap_or_else(|| (self.format)(sum))),
            )
            .children(self.total_label.map(|l| div().text_size(px(11.)).text_color(c.muted_foreground).child(l)));
        let lines = self.parts.iter().enumerate().map(|(i, p)| {
            div()
                .flex()
                .items_center()
                .gap(px(8.))
                .child(mark(colour_of(p.colour, i, &t), true))
                .child(div().flex_1().min_w_0().truncate().child(p.label.clone()))
                .child(figures(div()).font_weight(FontWeight::SEMIBOLD).child((self.format)(p.value)))
                .child(
                    figures(div())
                        .w(px(40.))
                        .text_right()
                        .text_size(m.fs_small)
                        .text_color(c.muted_foreground)
                        .child(format!("{}%", (p.value / all * 100.).round())),
                )
        });
        div()
            .id(self.id)
            .role(Role::Figure)
            .aria_label(self.label)
            .flex()
            .flex_wrap()
            .items_center()
            .gap_x(px(24.))
            .gap_y(px(16.))
            .w_full()
            .text_size(m.fs_control)
            .child(div().relative().flex_none().size(px(160.)).child(ring).child(middle))
            .child(div().flex().flex_col().flex_1().min_w(px(144.)).gap(px(6.)).children(lines))
    }
}
/// The largest first. Past `top` the others are one line, which stays at the end however large it is. The last of each says
/// whether it is that line.
pub fn rank(items: &[(SharedString, f64)], top: Option<usize>, rest: &str) -> Vec<(SharedString, f64, bool)> {
    let mut sorted: Vec<_> = items.iter().map(|(l, v)| (l.clone(), *v, false)).collect();
    sorted.sort_by(|a, b| b.1.total_cmp(&a.1));
    match top {
        Some(top) if sorted.len() > top + 1 => {
            let value = sorted.drain(top..).map(|l| l.1).sum();
            sorted.push((rest.to_string().into(), value, true));
            sorted
        }
        _ => sorted,
    }
}
/// Things in order of size, with their names and numbers written out, so no axis is needed.
#[derive(IntoElement)]
pub struct RankBars {
    id: ElementId,
    label: SharedString,
    items: Vec<(SharedString, f64)>,
    top: Option<usize>,
    rest: SharedString,
    format: Format,
}
impl RankBars {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), items: vec![], top: None, rest: "Other".into(), format: format() }
    }
    pub fn item(mut self, label: impl Into<SharedString>, value: f64) -> Self {
        self.items.push((label.into(), value));
        self
    }
    /// So many stand by themselves, and the smaller ones are added up.
    pub fn top(mut self, top: usize) -> Self {
        self.top = Some(top);
        self
    }
    /// What the line of the smaller ones is called.
    pub fn rest(mut self, rest: impl Into<SharedString>) -> Self {
        self.rest = rest.into();
        self
    }
    pub fn format(mut self, format: impl Fn(f64) -> SharedString + 'static) -> Self {
        self.format = Rc::new(format);
        self
    }
}
impl RenderOnce for RankBars {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let lines = rank(&self.items, self.top, &self.rest);
        let most = lines.iter().map(|l| l.1).fold(0., f64::max);
        let most = if most > 0. { most } else { 1. };
        let rows: Vec<AnyElement> = lines
            .into_iter()
            .map(|(label, value, other)| {
                let share = (value.max(0.) / most) as f32;
                let key = (self.id.clone(), label.clone());
                let at = gpui_base::transition(key, share, t.glide(), window, cx);
                div()
                    .flex()
                    .flex_col()
                    .gap(px(4.))
                    .min_w_0()
                    .child(
                        div()
                            .flex()
                            .justify_between()
                            .gap(px(12.))
                            .child(div().min_w_0().truncate().child(label))
                            .child(figures(div()).flex_none().font_weight(FontWeight::SEMIBOLD).child((self.format)(value))),
                    )
                    .child(
                        div().w_full().h(px(8.)).rounded_full().bg(c.muted).child(
                            div()
                                .h_full()
                                .w(relative(at.clamp(0., 1.)))
                                .rounded_r(px(4.))
                                .rounded_l(px(4.))
                                .bg(if other { c.muted_foreground } else { c.chart_1 }),
                        ),
                    )
                    .into_any_element()
            })
            .collect();
        div()
            .id(self.id)
            .role(Role::List)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .gap(px(10.))
            .w_full()
            .min_w_0()
            .text_size(m.fs_control)
            .children(rows)
    }
}
/// A small line without axes, beside a number.
#[derive(IntoElement)]
pub struct Sparkline {
    label: SharedString,
    values: Vec<f64>,
    colour: Option<Hsla>,
    height: Pixels,
}
impl Sparkline {
    pub fn new(label: impl Into<SharedString>, values: impl IntoIterator<Item = f64>) -> Self {
        Self { label: label.into(), values: values.into_iter().collect(), colour: None, height: px(32.) }
    }
    pub fn colour(mut self, colour: Hsla) -> Self {
        self.colour = Some(colour);
        self
    }
    pub fn height(mut self, height: Pixels) -> Self {
        self.height = height;
        self
    }
}
impl RenderOnce for Sparkline {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let colour = self.colour.unwrap_or(Theme::of(cx).colours.chart_1);
        let values = self.values;
        let picture = canvas(
            |_, _, _| {},
            move |b, _, window, _| {
                if values.len() < 2 {
                    return;
                }
                let low = values.iter().copied().fold(f64::INFINITY, f64::min);
                let high = values.iter().copied().fold(f64::NEG_INFINITY, f64::max);
                let span = if high > low { high - low } else { 1. };
                let mut path = stroke(2.);
                for (i, v) in values.iter().enumerate() {
                    let x = b.size.width * (i as f32 / (values.len() - 1) as f32);
                    let y = b.size.height * ((28. - ((v - low) / span) as f32 * 24.) / 32.);
                    let at = point(b.origin.x + x, b.origin.y + y);
                    if i == 0 { path.move_to(at) } else { path.line_to(at) }
                }
                if let Ok(path) = path.build() {
                    window.paint_path(path, colour);
                }
            },
        )
        .size_full();
        div()
            .id(ElementId::Name(self.label.clone()))
            .role(Role::Image)
            .aria_label(self.label)
            .w_full()
            .h(self.height)
            .child(picture)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn round_numbers_and_the_rest_in_one_line() {
        assert_eq!(ticks(61.), [0., 20., 40., 60., 80.]);
        assert_eq!(ticks(0.)[4], 4.);
        assert_eq!(plain_number(-12400.5), "-12,400.5");
        let items = [("a".into(), 1.), ("b".into(), 9.), ("c".into(), 5.), ("d".into(), 2.)];
        let lines = rank(&items, Some(2), "Other");
        assert_eq!(lines.iter().map(|l| (l.0.as_ref(), l.1, l.2)).collect::<Vec<_>>(), [
            ("b", 9., false),
            ("c", 5., false),
            ("Other", 3., true)
        ]);
    }
}
