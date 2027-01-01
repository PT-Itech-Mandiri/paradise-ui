//! Twelve screens for while an app starts. One `Loading` draws them all: hand it the kind, then `value` when you know how
//! far it is and `done` when the app is ready, and it fades away. Put your own mark in `logo` and your own words in
//! `name`, `label` and `steps`. It stands alone: copy this one file.
use gpui::prelude::*;
use gpui::{
    App, Bounds, Context, FontWeight, Hsla, PathBuilder, Pixels, Rgba, SharedString, Window, canvas, div, fill, point,
    px, relative, rgb, size,
};
use paradise_gpui::*;
use std::f32::consts::TAU;
use std::time::{Duration, Instant};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    /// The logo and the name over one bar.
    Bar,
    /// The frame of the app in grey.
    App,
    /// The logo over a short bar.
    Logo,
    /// A wide circle round the logo.
    Circle,
    /// A large number walking along the line it fills.
    Count,
    /// The outline of a nut, drawn.
    Outline,
    /// A pipe coming down past three steps.
    Steps,
    /// A picture of your own, the logo and a word of welcome.
    Welcome,
    /// A pressure gauge.
    Gauge,
    /// A flange whose eight nuts are run on crosswise.
    Bolts,
    /// A valve is opened and the page fills up.
    Fill,
    /// Balls rolling through a pipe with a loop in it.
    Loop,
}

/// Your mark, as high as `high`. Put your own here.
fn logo(high: f32, cx: &App) -> gpui::Div {
    let c = &Theme::of(cx).colours;
    let line = |part: f32| div().w(relative(part)).h(px(high * 0.09)).rounded_full().bg(c.primary_foreground);
    div()
        .size(px(high))
        .flex_none()
        .flex()
        .flex_col()
        .items_center()
        .justify_center()
        .gap(px(high * 0.11))
        .rounded(px(high * 0.24))
        .bg(c.primary)
        .child(line(0.56))
        .child(line(0.56))
        .child(line(0.56))
}

fn mix(a: Hsla, part: f32, b: Hsla) -> Hsla {
    let (a, b) = (Rgba::from(a), Rgba::from(b));
    let at = |x: f32, y: f32| x * part + y * (1. - part);
    Rgba { r: at(a.r, b.r), g: at(a.g, b.g), b: at(a.b, b.b), a: 1. }.into()
}
/// The points of a part of a circle, turned clockwise from the top. `from` and `to` are parts of a whole turn.
fn arc(x: f32, y: f32, r: f32, from: f32, to: f32) -> Vec<(f32, f32)> {
    let steps = (((to - from).abs() * 96.).ceil() as usize).max(1);
    (0..=steps)
        .map(|i| {
            let a = (from + (to - from) * i as f32 / steps as f32) * TAU;
            (x + r * a.sin(), y - r * a.cos())
        })
        .collect()
}
/// How far along `all` the part from 0 to `part` of its length goes.
fn along(all: &[(f32, f32)], from: f32, part: f32) -> Vec<(f32, f32)> {
    let long = |a: (f32, f32), b: (f32, f32)| (b.0 - a.0).hypot(b.1 - a.1);
    let whole: f32 = all.windows(2).map(|w| long(w[0], w[1])).sum();
    let (start, end) = (from.max(0.) * whole, part.min(1.) * whole);
    let mut out = vec![];
    let mut gone = 0.;
    for w in all.windows(2) {
        let one = long(w[0], w[1]);
        let at = |t: f32| (w[0].0 + (w[1].0 - w[0].0) * t, w[0].1 + (w[1].1 - w[0].1) * t);
        if gone + one >= start && gone <= end && one > 0. {
            if out.is_empty() {
                out.push(at(((start - gone) / one).clamp(0., 1.)));
            }
            out.push(at(((end - gone) / one).clamp(0., 1.)));
        }
        gone += one;
    }
    out
}
fn ease(t: f32) -> f32 {
    let t = t.clamp(0., 1.);
    t * t * (3. - 2. * t)
}

/// A drawing in a box of its own measures, fitted into the room it gets.
struct Pen<'a> {
    window: &'a mut Window,
    at: (f32, f32),
    scale: f32,
}
impl Pen<'_> {
    fn place(&self, (x, y): (f32, f32)) -> gpui::Point<Pixels> {
        point(px(self.at.0 + x * self.scale), px(self.at.1 + y * self.scale))
    }
    fn rect(&mut self, x: f32, y: f32, w: f32, h: f32, round: f32, colour: Hsla) {
        let bounds = Bounds::new(self.place((x, y)), size(px(w * self.scale), px(h * self.scale)));
        self.window.paint_quad(fill(bounds, colour).corner_radii(px(round * self.scale)));
    }
    fn disc(&mut self, x: f32, y: f32, r: f32, colour: Hsla) {
        self.rect(x - r, y - r, r * 2., r * 2., r, colour);
    }
    fn path(&mut self, mut builder: PathBuilder, points: &[(f32, f32)], closed: bool, colour: Hsla) {
        let Some(first) = points.first() else { return };
        builder.move_to(self.place(*first));
        for p in &points[1..] {
            builder.line_to(self.place(*p));
        }
        if closed {
            builder.close();
        }
        if let Ok(path) = builder.build() {
            self.window.paint_path(path, colour);
        }
    }
    fn fill(&mut self, points: &[(f32, f32)], colour: Hsla) {
        self.path(PathBuilder::fill(), points, true, colour);
    }
    /// A line with round ends.
    fn line(&mut self, points: &[(f32, f32)], wide: f32, colour: Hsla) {
        if points.len() < 2 {
            return;
        }
        self.path(PathBuilder::stroke(px(wide * self.scale)), points, false, colour);
        for end in [points[0], points[points.len() - 1]] {
            self.disc(end.0, end.1, wide / 2., colour);
        }
    }
}
/// A canvas of `wide` by `high` in its own measures. It keeps that shape.
fn drawing(wide: f32, high: f32, paint: impl FnOnce(&mut Pen) + 'static) -> impl IntoElement + Styled {
    canvas(
        |_, _, _| (),
        move |bounds, _, window, _| {
            let scale = (f32::from(bounds.size.width) / wide).min(f32::from(bounds.size.height) / high);
            let at = (
                f32::from(bounds.origin.x) + (f32::from(bounds.size.width) - wide * scale) / 2.,
                f32::from(bounds.origin.y) + (f32::from(bounds.size.height) - high * scale) / 2.,
            );
            paint(&mut Pen { window, at, scale });
        },
    )
}

#[derive(Clone, Copy)]
struct Tones {
    ground: Hsla,
    rail: Hsla,
    red: Hsla,
    ink: Hsla,
    soft: Hsla,
    steel: Hsla,
    steel_low: Hsla,
    steel_high: Hsla,
    yellow: Hsla,
}
impl Tones {
    fn of(cx: &App) -> Self {
        let c = &Theme::of(cx).colours;
        let (ground, ink, soft) = (c.background, c.foreground, c.muted_foreground);
        Self {
            ground,
            rail: mix(ink, 0.13, ground),
            red: c.primary,
            ink,
            soft,
            steel: mix(soft, 0.48, ground),
            steel_low: mix(soft, 0.68, ground),
            steel_high: mix(soft, 0.34, ground),
            yellow: rgb(0xf5c400).into(),
        }
    }
}

pub struct Loading {
    pub kind: Kind,
    pub name: SharedString,
    pub label: SharedString,
    pub steps: [SharedString; 3],
    value: Option<f32>,
    started: Instant,
    done: Option<Instant>,
}
impl Loading {
    pub fn new(kind: Kind, cx: &mut Context<Self>) -> Self {
        let label = match kind {
            Kind::Bar | Kind::App => "Loading",
            _ => "Getting things ready",
        };
        Self {
            kind,
            name: "Your app".into(),
            label: label.into(),
            steps: ["Signing you in".into(), "Fetching your work".into(), "Opening the page".into()],
            value: None,
            started: cx.background_executor().now(),
            done: None,
        }
    }
    /// How far it is, from 0 to 100, or nothing while nobody knows.
    pub fn value(&mut self, value: Option<f32>, cx: &mut Context<Self>) {
        self.value = value.map(|v| (v / 100.).clamp(0., 1.));
        cx.notify();
    }
    /// The app is ready: everything runs to its end and the screen fades away.
    pub fn done(&mut self, cx: &mut Context<Self>) {
        if self.done.is_none() {
            self.done = Some(cx.background_executor().now());
            cx.notify();
        }
    }

    /// The number, on a line that keeps its height while there is none.
    fn percent(&self, value: Option<f32>, size: f32, cx: &App) -> gpui::Div {
        let words = value.map(|v| format!("{:.0}%", v * 100.)).unwrap_or_default();
        heading(words, size, cx).min_h(px(size * 1.25))
    }
    fn words(&self, value: Option<f32>, cx: &App) -> gpui::Div {
        let t = Tones::of(cx);
        column(6.)
            .items_center()
            .child(heading(self.name.clone(), 24., cx))
            .child(div().text_color(t.soft).child(self.label.clone()))
            .child(self.percent(value, 28., cx))
    }
    fn body(&self, clock: f32, value: Option<f32>, wide: f32, high: f32, cx: &App) -> gpui::Div {
        let t = Tones::of(cx);
        // One round of `seconds`, from 0 to 1.
        let round = |seconds: f32| (clock / seconds).fract();
        let page = div().size_full().flex().flex_col().items_center().justify_center().gap(px(20.));
        let square = (wide * 0.74).min(high * 0.58).min(420.);
        match self.kind {
            Kind::Bar => page.child(
                column(0.)
                    .w(px(300_f32.min(wide - 48.)))
                    .items_center()
                    .child(logo(56., cx))
                    .child(heading(self.name.clone(), 28., cx).mt(px(20.)))
                    .child(
                        div().w_full().mt(px(22.)).child(
                            drawing(300., 6., {
                                let turn = round(1.5);
                                move |pen| {
                                    pen.rect(0., 0., 300., 6., 3., t.rail);
                                    match value {
                                        Some(v) if v > 0. => pen.rect(0., 0., 300. * v, 6., 3., t.red),
                                        Some(_) => {}
                                        None => {
                                            let from = -136. + ease(turn) * 436.;
                                            let (a, b) = (from.max(0.), (from + 135.).min(300.));
                                            if b > a {
                                                pen.rect(a, 0., b - a, 6., 3., t.red);
                                            }
                                        }
                                    }
                                }
                            })
                            .w_full()
                            .h(px(6.)),
                        ),
                    )
                    .child(
                        div()
                            .w_full()
                            .mt(px(12.))
                            .flex()
                            .justify_between()
                            .text_color(t.soft)
                            .child(self.label.clone())
                            .children(value.map(|v| {
                                div()
                                    .font_weight(FontWeight::SEMIBOLD)
                                    .text_color(t.ink)
                                    .child(format!("{:.0}%", v * 100.))
                            })),
                    ),
            ),
            Kind::App => skeleton_app(clock, wide, cx),
            Kind::Logo => page.child(logo(96., cx)).child(
                drawing(120., 5., {
                    let turn = round(1.4);
                    move |pen| {
                        pen.rect(0., 0., 120., 5., 2.5, t.rail);
                        match value {
                            Some(v) => pen.rect(0., 0., 120. * v, 5., 2.5, t.red),
                            None => pen.rect(ease((turn * 2. - 1.).abs()) * 72., 0., 48., 5., 2.5, t.red),
                        }
                    }
                })
                .w(px(120.))
                .h(px(5.)),
            ),
            Kind::Welcome => {
                let c = &Theme::of(cx).colours;
                page.child(
                    div()
                        .size(px(160.))
                        .rounded_full()
                        .bg(c.muted)
                        .flex()
                        .items_center()
                        .justify_center()
                        .child(Drawing::new(DrawingName::Packed).height(px(96.))),
                )
                .child(logo(48., cx))
                .child(
                    drawing(120., 5., {
                        let turn = round(1.4);
                        move |pen| {
                            pen.rect(0., 0., 120., 5., 2.5, t.rail);
                            match value {
                                Some(v) => pen.rect(0., 0., 120. * v, 5., 2.5, t.red),
                                None => pen.rect(ease((turn * 2. - 1.).abs()) * 72., 0., 48., 5., 2.5, t.red),
                            }
                        }
                    })
                    .w(px(120.))
                    .h(px(5.)),
                )
                .child(
                    column(6.)
                        .items_center()
                        .child(div().font_weight(FontWeight::BOLD).child(self.name.clone()))
                        .child(div().text_color(t.soft).child(self.label.clone())),
                )
            }
            Kind::Circle => {
                let turn = round(2.8);
                let ring = div()
                    .relative()
                    .size(px(square))
                    .child(
                        drawing(200., 200., move |pen| {
                            pen.line(&arc(100., 100., 94., 0., 1.), 3.2, t.rail);
                            match value {
                                Some(v) => {
                                    pen.line(&arc(100., 100., 94., 0., v), 3.2, t.red);
                                    let (x, y) = arc(100., 100., 94., v, v)[0];
                                    pen.disc(x, y, 9., t.red);
                                }
                                None => {
                                    let (from, to) = (ease(turn * 2. - 1.), ease(turn * 2.));
                                    pen.line(&arc(100., 100., 94., from, to.max(from + 0.005)), 3.2, t.red);
                                }
                            }
                        })
                        .absolute()
                        .top_0()
                        .left_0()
                        .size_full(),
                    )
                    .child(
                        column(16.)
                            .absolute()
                            .top_0()
                            .left_0()
                            .size_full()
                            .items_center()
                            .justify_center()
                            .child(logo(76., cx))
                            .child(div().text_color(t.soft).child(self.label.clone()))
                            .child(self.percent(value, 26., cx)),
                    );
                page.child(ring)
            }
            Kind::Count => {
                let turn = round(2.6);
                let side = (wide * 0.045).clamp(24., 64.);
                let low = (high * 0.15).max(84.);
                let number = (wide * 0.3).min(high * 0.4).min(360.);
                let word = (wide.min(high) * 0.17).clamp(44., 130.);
                let big = match value {
                    Some(v) => heading(format!("{:.0}", v * 100.), number, cx)
                        .absolute()
                        .bottom(px(low + 8.))
                        .left(px(side + v * (wide - 2. * side - number * 1.7).max(0.)))
                        .whitespace_nowrap(),
                    None => heading(self.label.clone(), word, cx)
                        .absolute()
                        .bottom(px(low + 24.))
                        .left(px(side))
                        .right(px(side)),
                };
                div()
                    .size_full()
                    .relative()
                    .child(logo(40., cx).absolute().top(px(side)).left(px(side)))
                    .child(big)
                    .child(
                        drawing(wide.max(1.), 8., move |pen| {
                            pen.rect(0., 0., wide, 8., 0., t.rail);
                            match value {
                                Some(v) => pen.rect(0., 0., wide * v, 8., 0., t.red),
                                None => {
                                    for i in -1..3 {
                                        let from = (i as f32 + turn) * wide * 0.6;
                                        let (a, b) = (from.max(0.), (from + wide * 0.22).min(wide));
                                        if b > a {
                                            pen.rect(a, 0., b - a, 8., 0., t.red);
                                        }
                                    }
                                }
                            }
                        })
                        .absolute()
                        .left_0()
                        .bottom(px(low))
                        .w_full()
                        .h(px(8.)),
                    )
                    .when(value.is_some(), |d| {
                        d.child(
                            div()
                                .absolute()
                                .left(px(side))
                                .bottom(px(low - 40.))
                                .text_color(t.soft)
                                .child(self.label.clone()),
                        )
                    })
            }
            Kind::Outline => {
                let turn = round(3.);
                let done = self.done.is_some();
                let shape = drawing(188., 188., move |pen| {
                    // A nut, six sided, with its hole.
                    let nut: Vec<(f32, f32)> = (0..=6)
                        .map(|i| {
                            let a = (i as f32 - 0.5) / 6. * TAU;
                            (94. + 80. * a.cos(), 94. + 80. * a.sin())
                        })
                        .collect();
                    let hole = arc(94., 94., 34., 0., 1.);
                    if done {
                        pen.fill(&nut, t.red);
                        pen.fill(&hole, t.ground);
                    }
                    for path in [&nut, &hole] {
                        pen.line(path, 7., t.rail);
                    }
                    match value {
                        Some(v) => {
                            pen.line(&along(&nut, 0., v / 0.7), 7., t.red);
                            if v > 0.7 {
                                pen.line(&along(&hole, 0., (v - 0.7) / 0.3), 7., t.red);
                            }
                        }
                        None => {
                            for path in [&nut, &hole] {
                                pen.line(&along(path, turn, turn + 0.28), 7., t.red);
                                if turn > 0.72 {
                                    pen.line(&along(path, 0., turn - 0.72), 7., t.red);
                                }
                            }
                        }
                    }
                })
                .size(px(square.min(340.)));
                page.gap(px(30.)).child(shape).child(self.words(value, cx))
            }
            Kind::Steps => {
                let turn = round(3.2);
                let tall = (high * 0.62).min(520.);
                let at = [0.36, 0.58, 0.8];
                let pipe = drawing(34., tall, move |pen| {
                    pen.rect(13., 0., 8., tall, 0., t.rail);
                    match value {
                        Some(v) => pen.rect(13., 0., 8., tall * v, 0., t.red),
                        None => {
                            for i in -1..3 {
                                let from = (i as f32 * 0.5 + turn) * tall;
                                let (a, b) = (from.max(0.), (from + tall * 0.19).min(tall));
                                if b > a {
                                    pen.rect(13., a, 8., b - a, 0., t.red);
                                }
                            }
                        }
                    }
                    for one in at {
                        let lit = match value {
                            Some(v) => v >= one,
                            None => (turn - one + 1.).fract() < 0.3,
                        };
                        pen.rect(0., tall * one - 6., 34., 12., 4., if lit { t.red } else { t.steel });
                    }
                })
                .w(px(34.))
                .h(px(tall));
                let names = self.steps.iter().zip(at).map(|(step, one)| {
                    let on = value.is_none_or(|v| v >= one);
                    heading(step.clone(), 22., cx)
                        .absolute()
                        .left(px(52.))
                        .top(px(tall * one - 14.))
                        .whitespace_nowrap()
                        .when(!on, |d| d.opacity(0.62))
                });
                let column_wide = 300_f32.min(wide - 32.);
                div().size_full().flex().justify_center().child(
                    column(0.)
                        .w(px(column_wide))
                        .child(div().relative().h(px(tall)).child(pipe).children(names))
                        .child(
                            beside(20.).ml(px(-21.)).child(logo(76., cx)).child(
                                column(4.)
                                    .child(div().text_color(t.soft).child(self.label.clone()))
                                    .child(self.percent(value, 34., cx)),
                            ),
                        ),
                )
            }
            Kind::Gauge => {
                // The needle rests at the left and goes round to the right as the value does.
                let sweep = match value {
                    Some(v) => v,
                    None => 0.15 + 0.7 * ease((round(2.4) * 2. - 1.).abs()),
                };
                let dial = drawing(200., 200., move |pen| {
                    let turn = |v: f32| -0.375 + 0.75 * v;
                    pen.disc(100., 100., 98., t.steel_high);
                    pen.disc(100., 100., 90., t.ground);
                    pen.line(&arc(100., 100., 66., turn(0.), turn(1.)), 14., t.rail);
                    if sweep > 0. {
                        pen.line(&arc(100., 100., 66., turn(0.), turn(sweep)), 14., t.red);
                    }
                    for i in 0..=30 {
                        let v = turn(i as f32 / 30.);
                        let ends = [arc(100., 100., 77., v, v)[0], arc(100., 100., 82., v, v)[0]];
                        pen.line(&ends, 1.2, t.soft);
                    }
                    let v = turn(sweep);
                    let tip = arc(100., 100., 75., v, v)[0];
                    let (left, right) =
                        (arc(100., 100., 12., v - 0.25, v - 0.25)[0], arc(100., 100., 12., v + 0.25, v + 0.25)[0]);
                    pen.fill(&[left, tip, right], t.ink);
                    pen.disc(100., 100., 20., t.steel);
                    pen.disc(100., 100., 8., t.steel_low);
                })
                .size(px(square));
                page.child(self.words(None, cx)).child(dial).child(self.percent(value, 36., cx))
            }
            Kind::Bolts => {
                let turn = round(4.4);
                let flange = drawing(200., 200., move |pen| {
                    pen.disc(100., 103., 96., t.steel_low);
                    pen.disc(100., 100., 96., t.steel);
                    pen.disc(100., 103., 53., t.steel_low);
                    pen.disc(100., 100., 53., t.steel_high);
                    pen.disc(100., 100., 37., t.ground);
                    // Crosswise, as a flange is pulled up.
                    for (k, seat) in [0, 4, 2, 6, 1, 5, 3, 7].into_iter().enumerate() {
                        let a = (seat as f32 * 45. + 22.5) / 360.;
                        let (x, y) = arc(100., 100., 73.5, a, a)[0];
                        pen.disc(x, y, 17.6, t.steel_low);
                        pen.disc(x, y, 9., t.ink.opacity(0.5));
                        let on = match value {
                            Some(v) => (v * 8. - k as f32).clamp(0., 1.),
                            None => {
                                let start = k as f32 * 0.055;
                                let into = ((turn - start) / 0.09).clamp(0., 1.);
                                let out = ((turn - 0.56 - start) / 0.07).clamp(0., 1.);
                                into * (1. - out)
                            }
                        };
                        if on > 0. {
                            let spin = (1. - on) * -2. / 3.;
                            let r = 14. * (1.5 - 0.5 * on);
                            let nut: Vec<(f32, f32)> = (0..6)
                                .map(|i| arc(x, y, r, i as f32 / 6. + spin + a, i as f32 / 6. + spin + a)[0])
                                .collect();
                            pen.fill(&nut, t.red.opacity((on * 4.).min(1.)));
                            pen.disc(x, y, r * 0.42, t.steel_high.opacity((on * 4.).min(1.)));
                        }
                    }
                })
                .size(px(square));
                page.gap(px(32.)).child(flange).child(self.words(value, cx))
            }
            Kind::Fill => {
                let turn = round(2.8);
                // How high the water stands, from the top of the page.
                let water = if self.done.is_some() { -40. } else { value.map_or(high * 0.75, |v| high * (1. - v)) };
                let d = (wide * 0.56).min(high * 0.46).min(360.);
                let (mid_x, mid_y) = (wide * 0.7, high * 0.32);
                let scene = drawing(wide.max(1.), high.max(1.), move |pen| {
                    let k = d / 200.;
                    let at = |x: f32, y: f32| (mid_x + x * k, mid_y + y * k);
                    // The stream out of the pipe.
                    pen.rect(mid_x - 15. * k, mid_y + 80. * k, 30. * k, (water - mid_y - 80. * k).max(0.), 0., t.red);
                    // The water, with two waves.
                    let wave = |phase: f32, lift: f32| {
                        let mut points: Vec<(f32, f32)> = (0..=48)
                            .map(|i| {
                                let x = wide * i as f32 / 48.;
                                (x, water - lift + 9. * ((x / 190. + phase) * TAU).sin())
                            })
                            .collect();
                        points.extend([(wide, high), (0., high)]);
                        points
                    };
                    pen.fill(&wave(turn + 0.5, 10.), mix(t.red, 0.55, t.ground));
                    pen.fill(&wave(turn, 0.), t.red);
                    // The pipe and the valve.
                    pen.rect(mid_x - 23. * k, 0., 46. * k, mid_y - 52. * k, 0., t.steel);
                    let (x, y) = at(-23., 40.);
                    pen.rect(x, y, 46. * k, 52. * k, 0., t.steel);
                    for (w, y, tone) in [(72., -74., t.steel_high), (72., -60., t.steel_low), (72., 50., t.steel_high)]
                    {
                        let (x, y) = at(-w / 2., y);
                        pen.rect(x, y, w * k, 12. * k, 3. * k, tone);
                    }
                    // The hand wheel turns.
                    let spin = value.map_or(ease(turn) * 0.4, |v| v * 2.);
                    pen.line(&arc(mid_x, mid_y, 62. * k, 0., 1.), 13., t.yellow);
                    for i in 0..4 {
                        let a = spin + i as f32 / 4.;
                        pen.line(&[(mid_x, mid_y), arc(mid_x, mid_y, 62. * k, a, a)[0]], 8., t.yellow);
                    }
                    pen.disc(mid_x, mid_y, 16. * k, t.steel_low);
                })
                .absolute()
                .top_0()
                .left_0()
                .size_full();
                let side = (wide * 0.07).clamp(24., 96.);
                div()
                    .size_full()
                    .relative()
                    .child(scene)
                    .child(
                        column(8.)
                            .absolute()
                            .left(px(side - 16.))
                            .top(px((high * 0.12).clamp(20., 120.)))
                            .w(px((wide * 0.44).min(520.)))
                            // On its own ground, so the water can run behind it.
                            .p(px(16.))
                            .rounded(px(20.))
                            .bg(t.ground)
                            .child(div().text_color(t.soft).font_weight(FontWeight::SEMIBOLD).child(self.name.clone()))
                            .child(heading(self.label.clone(), (wide.min(high) * 0.086).clamp(28., 68.), cx)),
                    )
                    .child(
                        self.percent(value, 40., cx).absolute().left(px(side)).bottom(px(16.)).text_color(
                            if water < high - 60. { Theme::of(cx).colours.primary_foreground } else { t.ink },
                        ),
                    )
            }
            Kind::Loop => {
                let turn = round(3.6);
                // A pipe that comes in, goes once round and goes out.
                let mut path: Vec<(f32, f32)> = vec![(-20., 250.), (150., 250.)];
                path.extend((0..=72).map(|i| {
                    let a = i as f32 / 72. * TAU;
                    (240. - 90. * (1. - i as f32 / 36.) + 90. * a.sin(), 160. + 90. * a.cos())
                }));
                path.extend([(330., 250.), (500., 250.)]);
                let pipe = drawing(480., 320., move |pen| {
                    pen.line(&path, 36., t.steel);
                    pen.line(&path, 24., t.ground);
                    match value {
                        Some(v) => {
                            let part = along(&path, 0., v.max(0.001));
                            pen.line(&part, 24., t.red);
                            if let Some(&(x, y)) = part.last() {
                                pen.disc(x, y, 12., t.yellow);
                            }
                        }
                        None => {
                            for i in 0..5 {
                                let at = (turn + i as f32 / 5.).fract();
                                if let Some(&(x, y)) = along(&path, 0., at.max(0.001)).last() {
                                    pen.disc(x, y, 10.5, t.yellow);
                                }
                            }
                        }
                    }
                })
                .w(px((wide - 32.).min(720.)))
                .h(px((wide - 32.).min(720.) / 1.5));
                page.gap(px(28.)).child(pipe).child(self.words(value, cx))
            }
        }
    }
}

fn column(gap: f32) -> gpui::Div {
    div().flex().flex_col().gap(px(gap))
}
fn beside(gap: f32) -> gpui::Div {
    div().flex().items_center().gap(px(gap))
}
fn heading(words: impl Into<SharedString>, size: f32, cx: &App) -> gpui::Div {
    let t = Theme::of(cx);
    div()
        .font_family(t.fonts.heading.clone())
        .font_weight(FontWeight(t.shape.w_title))
        .text_size(px(size))
        .line_height(px(size * 1.15))
        .child(words.into())
}
/// The frame of an app with its sidebar, its bar and a table, in grey.
fn skeleton_app(clock: f32, wide: f32, cx: &App) -> gpui::Div {
    let c = &Theme::of(cx).colours;
    // It breathes, unless less movement was asked for (the clock stands still then).
    let breath = 0.75 + 0.25 * (clock / 1.9 * TAU).cos();
    let tone = c.foreground.opacity(0.11);
    let block = move |w: f32, h: f32| div().flex_none().w(px(w)).h(px(h)).rounded(px(8.)).bg(tone).opacity(breath);
    let side = (wide >= 768.).then(|| {
        let faint = c.sidebar_foreground.opacity(0.2);
        let mark = move |w: f32, h: f32| div().flex_none().w(px(w)).h(px(h)).rounded(px(6.)).bg(faint).opacity(breath);
        column(2.)
            .flex_none()
            .w(px(240.))
            .h_full()
            .p(px(12.))
            .bg(c.sidebar)
            .child(beside(10.).h(px(40.)).px(px(6.)).mb(px(24.)).child(mark(32., 32.)).child(mark(112., 12.)))
            .children([84., 64., 104., 72., 92.].into_iter().enumerate().map(|(i, w)| {
                beside(10.)
                    .h(px(36.))
                    .px(px(10.))
                    .rounded(px(10.))
                    .when(i == 1, |d| d.bg(c.sidebar_accent))
                    .child(mark(20., 20.))
                    .child(mark(w, 12.))
            }))
    });
    let rows = [(0.46, 0.62), (0.58, 0.48), (0.38, 0.70), (0.52, 0.56), (0.44, 0.40), (0.60, 0.64), (0.36, 0.52)];
    let line = |a: f32, b: f32, first: bool| {
        let cell = |part: f32| {
            div().flex_1().child(div().w(relative(part)).h(px(12.)).rounded(px(8.)).bg(tone).opacity(breath))
        };
        beside(24.)
            .h(px(if first { 42. } else { 48. }))
            .px(px(16.))
            .when(!first, |d| d.border_t_1())
            .border_color(c.border)
            .child(cell(a))
            .child(cell(b))
            .when(wide >= 640., |d| d.child(block(90., 12.)).child(block(70., 12.)))
    };
    div().size_full().flex().children(side).child(
        column(0.)
            .flex_1()
            .min_w_0()
            .child(
                beside(12.)
                    .h(px(60.))
                    .px(px(24.))
                    .border_b_1()
                    .border_color(c.border)
                    .child(block(28., 28.))
                    .child(block(140., 28.))
                    .child(div().flex_1())
                    .child(block(28., 28.)),
            )
            .child(
                column(20.)
                    .w_full()
                    .max_w(px(1280.))
                    .mx_auto()
                    .p(px(24.))
                    .child(column(10.).child(block(220., 26.)).child(block(320., 12.)))
                    .child(
                        column(0.)
                            .overflow_hidden()
                            .rounded(px(20.))
                            .border_1()
                            .border_color(c.border)
                            .bg(c.card)
                            .children(rows.into_iter().enumerate().map(|(i, (a, b))| line(a, b, i == 0))),
                    ),
            ),
    )
}

/// How long the way out takes.
const OUT: Duration = Duration::from_millis(500);

impl Render for Loading {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let now = cx.background_executor().now();
        let gone = self.done.map_or(0., |at| (now - at).as_secs_f32() / OUT.as_secs_f32());
        if gone >= 1. {
            return div().into_any_element();
        }
        let still = cx.reduce_motion();
        let clock = if still { 0. } else { (now - self.started).as_secs_f32() };
        if !still || self.done.is_some() {
            window.request_animation_frame();
        }
        let value = if self.done.is_some() { Some(1.) } else { self.value };
        let room = window.viewport_size();
        let (wide, high) = (f32::from(room.width), f32::from(room.height));
        let c = &Theme::of(cx).colours;
        div()
            .id("loading")
            .role(gpui::Role::ProgressIndicator)
            .aria_label(self.label.clone())
            .size_full()
            .overflow_hidden()
            // Nothing under it is pressed while it stands there.
            .occlude()
            .bg(c.background)
            .text_color(c.foreground)
            .opacity(1. - ease(gone))
            .child(self.body(clock, value, wide, high, cx))
            .into_any_element()
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn a_part_of_a_line_is_that_long() {
        let line = [(0., 0.), (10., 0.), (10., 10.)];
        assert_eq!(super::along(&line, 0., 0.5), [(0., 0.), (10., 0.), (10., 0.)]);
        assert_eq!(super::along(&line, 0.25, 0.75), [(5., 0.), (10., 0.), (10., 5.)]);
    }
}
