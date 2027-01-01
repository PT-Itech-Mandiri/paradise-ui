use super::show_kit::{CardFace, ShowCard, askew, bounds_of, card_corner, follow, hand_of, take};
use crate::colour::{hex, mix, shadow};
use crate::draw::{around, drawing, turn};
use crate::motion::{cycle, hold, since, spring};
use crate::skin::{focus_of, ring};
use crate::{Button, ButtonVariant, Theme};
use gpui::prelude::*;
use gpui::{
    AnyElement, App, ElementId, FontWeight, Hsla, Pixels, Role, SharedString, Size, Window, div, linear_color_stop,
    linear_gradient, px, size,
};
use gpui_base::ElementExt as _;
use std::rc::Rc;
use std::time::Duration;

/// How much is made of a card: a glow from rare on, rays from epic.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Rarity {
    Common,
    Uncommon,
    Rare,
    Epic,
    Legendary,
}
impl Rarity {
    pub fn label(self) -> &'static str {
        match self {
            Self::Common => "Common",
            Self::Uncommon => "Uncommon",
            Self::Rare => "Rare",
            Self::Epic => "Epic",
            Self::Legendary => "Legendary",
        }
    }
    pub fn colour(self) -> Hsla {
        hex(match self {
            Self::Common => 0x8a8f98,
            Self::Uncommon => 0x2b8a72,
            Self::Rare => 0x3e74c9,
            Self::Epic => 0x8a56c4,
            Self::Legendary => 0xe0962a,
        })
    }
    fn level(self) -> usize {
        match self {
            Self::Common | Self::Uncommon => 0,
            Self::Rare => 1,
            Self::Epic => 2,
            Self::Legendary => 3,
        }
    }
}
/// A card of a pack, how rare it is and a mark beside that at the end.
#[derive(Clone)]
pub struct PackCard {
    card: ShowCard,
    rarity: Option<Rarity>,
    mark: Option<SharedString>,
}
impl PackCard {
    pub fn new(card: ShowCard) -> Self {
        Self { card, rarity: None, mark: None }
    }
    pub fn rarity(mut self, rarity: Rarity) -> Self {
        self.rarity = Some(rarity);
        self
    }
    /// Such as "New".
    pub fn mark(mut self, mark: impl Into<SharedString>) -> Self {
        self.mark = Some(mark.into());
        self
    }
}
type Front = Rc<dyn Fn(Size<Pixels>) -> AnyElement>;
/// One sealed pack.
#[derive(Clone)]
pub struct Pack {
    label: SharedString,
    colour: Hsla,
    front: Front,
    cards: Rc<Vec<PackCard>>,
}
impl Pack {
    /// `front` is what is printed on the wrapper, drawn to fill it; `colour` is the wrapper itself.
    pub fn new<E: IntoElement>(
        label: impl Into<SharedString>,
        colour: Hsla,
        front: impl Fn(Size<Pixels>) -> E + 'static,
        cards: Vec<PackCard>,
    ) -> Self {
        Self { label: label.into(), colour, front: Rc::new(move |s| front(s).into_any_element()), cards: Rc::new(cards) }
    }
}
type Told = Rc<dyn Fn(usize, &mut Window, &mut App)>;
type Named = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;
type Done = Rc<dyn Fn(&mut Window, &mut App)>;

/// Packs that are torn open. Pull the strip off, turn each card over by hand or with a press, throw it away to see the
/// next, and at the end all of them lie side by side. There is a button for everything, and with less movement each step
/// is simply there.
#[derive(IntoElement)]
pub struct PackOpening {
    id: ElementId,
    packs: Vec<Pack>,
    back: CardFace,
    ratio: f32,
    height: f32,
    finish: Option<(SharedString, Done)>,
    on_open: Option<Told>,
    on_reveal: Option<Named>,
    on_end: Option<Told>,
    on_card: Option<Named>,
}
impl PackOpening {
    /// `back` is on the back of every card.
    pub fn new<E: IntoElement>(
        id: impl Into<ElementId>,
        packs: Vec<Pack>,
        back: impl Fn(Size<Pixels>, Pixels) -> E + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            packs,
            back: Rc::new(move |s, r| back(s, r).into_any_element()),
            ratio: 5. / 7.,
            height: 580.,
            finish: None,
            on_open: None,
            on_reveal: None,
            on_end: None,
            on_card: None,
        }
    }
    /// Width of a card for a height of 1.
    pub fn ratio(mut self, ratio: f32) -> Self {
        self.ratio = ratio;
        self
    }
    /// Of the stage, in pixels.
    pub fn height(mut self, height: f32) -> Self {
        self.height = height;
        self
    }
    /// The button after the last pack, which then starts over.
    pub fn finish(mut self, label: impl Into<SharedString>, on: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.finish = Some((label.into(), Rc::new(on)));
        self
    }
    /// With the place of the pack.
    pub fn on_open(mut self, on: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_open = Some(Rc::new(on));
        self
    }
    /// With the id of the card that was turned over.
    pub fn on_reveal(mut self, on: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_reveal = Some(Rc::new(on));
        self
    }
    /// With the place of the pack whose cards are all laid out.
    pub fn on_end(mut self, on: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_end = Some(Rc::new(on));
        self
    }
    /// A card that was chosen at the end.
    pub fn on_card(mut self, on: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_card = Some(Rc::new(on));
        self
    }
}
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
enum Phase {
    #[default]
    Sealed,
    Cards,
    End,
}
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
struct Flow {
    phase: Phase,
    at: usize,
    up: bool,
}
#[derive(Clone, Copy, PartialEq)]
enum Did {
    Open,
    Turn,
    Next,
    Skip,
}
/// What comes after what. A press turns the top card over, the next one puts it away, and after the last all are laid out.
fn flow(s: Flow, did: Did, cards: usize) -> Flow {
    match (s.phase, did) {
        (Phase::Sealed, Did::Open) => Flow { phase: Phase::Cards, at: 0, up: false },
        (Phase::Cards, Did::Skip) => Flow { phase: Phase::End, up: false, ..s },
        (Phase::Cards, Did::Turn) => Flow { up: true, ..s },
        (Phase::Cards, Did::Next) if s.up && s.at + 1 < cards => Flow { at: s.at + 1, up: false, ..s },
        (Phase::Cards, Did::Next) if s.up => Flow { phase: Phase::End, up: false, ..s },
        _ => s,
    }
}
#[derive(Default)]
struct Opening {
    pack: usize,
    /// Counts the packs that were begun, so that each one moves from where it starts.
    round: usize,
    flow: Flow,
    /// How far the strip is torn, and from which side: 1 from the right, -1 from the left.
    torn: f32,
    side: f32,
    /// The strip goes by itself.
    going: bool,
    /// Counts the showers of cut paper, and what the last one was made for.
    burst: usize,
    rarity: Option<Rarity>,
}
/// In the pack: where a card lies and how large it is, from the middle of the stage.
const SEALED: (f32, f32, f32) = (0., -8., 0.86);
/// The pile lies a little above the middle.
const TOP: f32 = -46.;
/// Rows for the cards at the end: as large as the room allows, the last row in the middle.
fn spread(n: usize, w: f32, h: f32, card: (f32, f32)) -> Vec<(f32, f32, f32)> {
    let (label, gap) = (30., 12.);
    let mut best = (1, 0_f32);
    for columns in 1..=n.max(1) {
        let rows = n.div_ceil(columns) as f32;
        let scale = ((w - gap * (columns as f32 - 1.)) / columns as f32 / card.0)
            .min(((h - gap * (rows - 1.)) / rows - label) / card.1)
            .min(0.72);
        if scale > best.1 + 0.001 {
            best = (columns, scale);
        }
    }
    let (columns, scale) = best;
    let rows = n.div_ceil(columns);
    let (cw, ch) = (card.0 * scale + gap, card.1 * scale + label + gap);
    (0..n)
        .map(|i| {
            let row = i / columns;
            let in_row = columns.min(n - row * columns);
            let x = ((i % columns) as f32 - (in_row as f32 - 1.) / 2.) * cw;
            (x, (row as f32 - (rows as f32 - 1.) / 2.) * ch - label / 2., scale)
        })
        .collect()
}
const STRIP: usize = 20;
/// How the strip hangs when `part` of it is torn off: how much each piece turns.
fn curl(part: f32) -> Vec<(f32, f32)> {
    let over = |s: f32| if s <= 0. { 0. } else { 3.35 * (1. - (-s / 0.17).exp()) };
    let tear = 1. - part;
    (0..STRIP).map(|k| ((k as f32 + 0.5) / STRIP as f32, over((k as f32 + 0.5) / STRIP as f32 - tear))).collect()
}
/// The printed side of a wrapper `w` by `h`, shaded at its edges as a filled bag is.
fn wrapper(pack: &Pack, w: f32, h: f32) -> gpui::Div {
    let shade = |angle: f32, from: f32, to: f32| {
        linear_gradient(angle, linear_color_stop(gpui::black().opacity(from), 0.), linear_color_stop(gpui::black().opacity(to), 1.))
    };
    div()
        .relative()
        .w(px(w))
        .h(px(h))
        .bg(pack.colour)
        .child((pack.front)(size(px(w), px(h))))
        .child(div().absolute().top_0().bottom_0().left_0().w(px(w * 0.2)).bg(shade(90., 0.26, 0.)))
        .child(div().absolute().top_0().bottom_0().right_0().w(px(w * 0.2)).bg(shade(90., 0., 0.24)))
}
/// The sealed ends of a wrapper: ridges pressed into the foil and teeth cut along the edge.
fn seals(colour: Hsla, w: f32, h: f32, top: bool, bottom: bool, from: f32, to: f32) -> impl IntoElement {
    drawing(move |pen| {
        let teeth = 22;
        let tooth = w / teeth as f32;
        for (on, y, out) in [(top, 0., -h * 0.012), (bottom, h, h * 0.012)] {
            if !on {
                continue;
            }
            for i in 0..teeth {
                let x = i as f32 * tooth;
                if x + tooth < from || x > to {
                    continue;
                }
                pen.fill(&[(x, y), (x + tooth / 2., y + out), (x + tooth, y)], colour);
            }
            let (start, high) = (if y == 0. { 0. } else { h * 0.93 }, h * 0.07);
            pen.fill(&[(from, start), (to, start), (to, start + high), (from, start + high)], gpui::black().opacity(0.08));
            let mut x = from;
            while x < to {
                pen.fill(&[(x, start), (x + 1.5, start), (x + 1.5, start + high), (x, start + high)], gpui::black().opacity(0.2));
                x += 5.;
            }
        }
    })
    .absolute()
    .top_0()
    .left_0()
    .w(px(w))
    .h(px(h))
}
/// The torn part of the strip, curling up and away, its bare side showing.
fn curled(w: f32, tear: f32, part: f32, side: f32) -> impl IntoElement {
    drawing(move |pen| {
        let mirror = |x: f32| if side > 0. { x } else { w - x };
        let step = w / STRIP as f32;
        let (mut x, mut y) = ((1. - part) * w, tear / 2.);
        for (k, (at, angle)) in curl(part).into_iter().enumerate() {
            if at + 0.5 / (STRIP as f32) < 1. - part {
                continue;
            }
            let (sin, cos) = angle.sin_cos();
            let (nx, ny) = (x + cos * step, y - sin * step);
            // Across the strip, at right angles to where it heads.
            let (ax, ay) = (sin * tear / 2., cos * tear / 2.);
            let grey = mix(hex(0xcfd1d6), hex(0x8d9098), (angle / 3.4).min(1.) * if k % 2 == 0 { 1. } else { 0.9 });
            pen.fill(
                &[
                    (mirror(x - ax), y - ay),
                    (mirror(nx - ax), ny - ay),
                    (mirror(nx + ax), ny + ay),
                    (mirror(x + ax), y + ay),
                ],
                grey,
            );
            (x, y) = (nx, ny);
        }
    })
    .absolute()
    .top_0()
    .left_0()
    .w(px(w))
    .h(px(tear))
}
/// A sun of cut paper, fading out from the middle.
fn rays(colour: Hsla, across: f32, at: f32) -> impl IntoElement {
    drawing(move |pen| {
        let centre = (across / 2., across / 2.);
        let other = mix(colour, hex(0x15121c), 0.48);
        for i in 0..40 {
            let from = at + i as f32 * 9.;
            for (inner, outer, alpha) in [(0., 0.18, 1.), (0.18, 0.24, 0.7), (0.24, 0.29, 0.42), (0.29, 0.34, 0.18)] {
                let (a, b) = (across * inner, across * outer);
                let ink = if i % 2 == 0 { colour } else { other };
                pen.fill(
                    &[
                        around(centre, a, from),
                        around(centre, b, from),
                        around(centre, b, from + 9.),
                        around(centre, a, from + 9.),
                    ],
                    ink.opacity(alpha),
                );
            }
        }
    })
    .size(px(across))
}
/// Bits of cut paper that fly up and come down, `time` seconds after they start.
fn confetti(colour: Hsla, count: usize, reach: f32, time: f32) -> impl IntoElement {
    drawing(move |pen| {
        let (w, h) = pen.size();
        let cream = hex(0xf7ecd8);
        let inks = [colour, mix(colour, cream, 0.45), cream, mix(colour, gpui::black(), 0.22)];
        for i in 0..count {
            let hash = |k: u32| askew("bit", i as u32 * 7 + k) / 2. + 0.5;
            let long = 1.1 + hash(0) * 0.7;
            let t = time / long;
            if !(0. ..1.).contains(&t) {
                continue;
            }
            let a = i as f32 / count as f32 * std::f32::consts::TAU + hash(1) * 0.5;
            let far = reach * (0.55 + hash(2) * 0.7);
            let (x, y) = (a.cos() * far, a.sin() * far * 0.85 - reach * 0.25);
            let (x, y, alpha) = if t < 0.34 {
                let e = 1. - (1. - t / 0.34).powi(3);
                (x * e, y * e, 1.)
            } else {
                let e = (t - 0.34) / 0.66;
                (x * (1. + 0.2 * e), y + reach * 1.1 * e * e, 1. - e * e)
            };
            let at = (w / 2. + x, h / 2. + y);
            let side = 6. + hash(3) * 8.;
            let spin = (hash(4) - 0.5) * 900. * t;
            let tall = side * (0.6 + hash(5) * 0.8);
            let shape: Vec<(f32, f32)> = match i % 3 {
                0 => vec![(-side / 2., -tall / 2.), (side / 2., -tall / 2.), (side / 2., tall / 2.), (-side / 2., tall / 2.)],
                1 => vec![(0., -tall / 2.), (side / 2., tall / 2.), (-side / 2., tall / 2.)],
                _ => vec![(-side / 2., -tall / 2.), (side / 2., 0.), (-side / 2., tall / 2.)],
            };
            let shape: Vec<_> = shape.into_iter().map(|(x, y)| turn((at.0 + x, at.1 + y), at, spin)).collect();
            pen.fill(&shape, inks[i % 4].opacity(alpha));
        }
    })
    .size_full()
}
impl RenderOnce for PackOpening {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, s) = (&t.colours, &t.shape);
        let (at_box, keep) = bounds_of(self.id.clone(), window, cx);
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| Opening::default());
        let hand = hand_of(self.id.clone(), window, cx);
        let calm = cx.reduce_motion();
        let total = self.packs.len();
        let (index, round, now, torn_to, side, going, bursts, burst_of) = {
            let o = state.read(cx);
            (o.pack.min(total.saturating_sub(1)), o.round, o.flow, o.torn, o.side, o.going, o.burst, o.rarity)
        };
        let width = f32::from(at_box.size.width);
        let wide = if width > 0. { width } else { 640. };
        let high = self.height;
        let h = (high - 210.).min(372.).min(wide * 0.6 / self.ratio).round().max(60.);
        let card = ((h * self.ratio).round(), h);
        let wrap = ((card.0 * 1.06).round(), (card.1 * 1.13).round());
        let id = self.id.clone();
        let key = move |name: String| ElementId::from((id.clone(), SharedString::from(name)));
        let Some(pack) = self.packs.get(index).cloned() else {
            return div().id(self.id).into_any_element();
        };
        let cards = pack.cards.clone();
        let n = cards.len();
        let left = total - index - 1;
        let top = (now.phase == Phase::Cards).then(|| cards.get(now.at)).flatten();
        let level = top.and_then(|c| c.rarity).map_or(0, Rarity::level);

        // Every step goes through here: the buttons and the hand.
        let go: Rc<dyn Fn(Did, &mut Window, &mut App)> = {
            let state = state.clone();
            let cards = cards.clone();
            let (on_open, on_reveal, on_end) = (self.on_open, self.on_reveal, self.on_end);
            Rc::new(move |did, window, cx| {
                let was = state.read(cx).flow;
                let next = flow(was, did, cards.len());
                if next == was {
                    return;
                }
                let turned = (did == Did::Turn).then(|| cards.get(was.at)).flatten();
                let rarity = turned.and_then(|c| c.rarity).filter(|r| r.level() > 0);
                state.update(cx, |o, cx| {
                    o.flow = next;
                    if rarity.is_some() {
                        o.burst += 1;
                        o.rarity = rarity;
                    }
                    cx.notify();
                });
                if did == Did::Open
                    && let Some(on) = &on_open
                {
                    on(index, window, cx)
                }
                if let (Some(card), Some(on)) = (turned, &on_reveal) {
                    on(&card.card.id, window, cx)
                }
                if next.phase == Phase::End
                    && let Some(on) = &on_end
                {
                    on(index, window, cx)
                }
            })
        };
        let tear_off = {
            let state = state.clone();
            let go = go.clone();
            Rc::new(move |window: &mut Window, cx: &mut App| {
                if cx.reduce_motion() {
                    go(Did::Open, window, cx);
                } else {
                    state.update(cx, |o, cx| {
                        if o.side == 0. {
                            o.side = 1.;
                        }
                        (o.torn, o.going) = (1.02, true);
                        cx.notify();
                    })
                }
            })
        };

        let (mx, my) = (wide / 2., high / 2.);
        let grip = hand.read(cx).grip;
        let what = hand.read(cx).what;
        // A hand on the sealed pack tears along its upper edge.
        if now.phase == Phase::Sealed
            && !calm
            && !going
            && what == 0
            && let Some(g) = grip.filter(|g| g.moved)
        {
            let pack_x = f32::from(at_box.left()) + mx - wrap.0 / 2.;
            let pack_y = f32::from(at_box.top()) + my - wrap.1 / 2. - 20.;
            let from = (f32::from(g.from.x) - pack_x) / wrap.0;
            if (f32::from(g.from.y) - pack_y) / wrap.1 < 0.34 {
                let gone = g.by().0;
                let side = if side != 0. { side } else if gone < 0. { 1. } else { -1. };
                let start = if side > 0. { from.max(0.7) } else { from.min(0.3) };
                let reached = start + gone / wrap.0;
                let part = if side > 0. { 1. - reached } else { reached };
                // What is torn stays torn.
                if part > torn_to {
                    state.update(cx, |o, cx| {
                        (o.side, o.torn) = (side, if part > 0.93 { 1.02 } else { part });
                        cx.notify();
                    });
                }
            }
        }
        let torn = spring(key(format!("tear{round}")), torn_to, if going { 60. } else { 420. }, 0.004, window, cx).clamp(0., 1.);
        if now.phase == Phase::Sealed && torn > 0.96 {
            let go = go.clone();
            window.defer(cx, move |window, cx| go(Did::Open, window, cx));
        }

        // Behind a rare one the room grows dark and a sun comes up.
        let big = now.phase == Phase::Cards && now.up && level >= 2;
        let dark = spring(key("dark".into()), if !big { 0. } else if level > 2 { 0.86 } else { 0.62 }, 90., 0.005, window, cx);
        let sun = spring(key("sun".into()), if big { 1. } else { 0.12 }, 60., 0.005, window, cx);
        let shine = spring(key("shine".into()), if big { 1. } else { 0. }, 90., 0.01, window, cx);
        let glow_at = match now.phase {
            Phase::End => n.saturating_sub(1),
            _ if now.up => now.at,
            _ => now.at.saturating_sub(1),
        };
        let glow = cards.get(glow_at).and_then(|c| c.rarity).unwrap_or(Rarity::Common).colour();
        let mut below: Vec<AnyElement> = vec![];
        if dark > 0. {
            below.push(div().absolute().inset_0().bg(hex(0x15121c).opacity(dark)).into_any_element());
        }
        if shine > 0. {
            let across = h * 3. * sun;
            let at = if calm { 0. } else { cycle(key("spin".into()), Duration::from_secs(46), window, cx) * 360. };
            below.push(
                div()
                    .absolute()
                    .left(px(mx - across / 2.))
                    .top(px(my + TOP - across / 2.))
                    .opacity(shine)
                    .child(rays(glow, across, at))
                    .into_any_element(),
            );
        }
        // A rare card glows before it is turned.
        if now.phase == Phase::Cards && !now.up && level > 0 {
            let colour = top.and_then(|c| c.rarity).unwrap_or(Rarity::Rare).colour();
            let beat = if calm {
                1.
            } else {
                let at = cycle(key("pulse".into()), Duration::from_secs(2), window, cx);
                0.75 + 0.25 * (at * std::f32::consts::TAU).cos()
            };
            let [blur, spread] = [[34., 4.], [52., 9.], [74., 16.]][level - 1];
            below.push(
                div()
                    .absolute()
                    .left(px(mx - card.0 / 2.))
                    .top(px(my + TOP - card.1 / 2.))
                    .w(px(card.0))
                    .h(px(card.1))
                    .rounded(px(18.))
                    .bg(colour.opacity(beat))
                    .shadow(vec![
                        shadow(0., 0., 0., 4., colour.opacity(beat), false),
                        shadow(0., 0., blur, spread, colour.opacity(beat), false),
                    ])
                    .into_any_element(),
            );
        }

        // The cards, from the bottom of the pile to the top, and then those put away.
        let ended = now.phase == Phase::End;
        let waited = since(key("end".into()), (round, ended), Duration::from_millis(38 * n as u64 + 500), window, cx);
        let seats = spread(n, wide - if wide < 560. { 24. } else { 56. }, high - 118., card);
        let tiny = 0.17_f32.min((wide - 40.) / n.max(1) as f32 / card.0 - 0.02);
        let mut drawn: Vec<(usize, AnyElement)> = vec![];
        let mut places: Vec<AnyElement> = vec![];
        for (i, one) in cards.iter().enumerate() {
            let waiting = ended && !calm && waited < Duration::from_millis(38 * i as u64);
            let pile_seat = |at: usize| {
                if i < at {
                    ((i as f32 - (n as f32 - 1.) / 2.) * (card.0 * tiny + 8.), high / 2. - 92., tiny)
                } else {
                    let under = (i - at).min(3);
                    let lean: f32 = [0., -2.2, 1.7, -1.1][under];
                    (lean * 1.2, TOP + under as f32 * -1.5, if under > 0 { 0.985 } else { 1. })
                }
            };
            let seat = match now.phase {
                Phase::Sealed => SEALED,
                Phase::Cards => pile_seat(now.at),
                Phase::End if waiting => pile_seat(now.at),
                Phase::End => (seats[i].0, seats[i].1 - 26., seats[i].2),
            };
            let flipped = now.phase != Phase::Sealed && ((ended && !waiting) || i < now.at || (i == now.at && now.up));
            let held = now.phase == Phase::Cards && i == now.at;
            let stiff = if held { [170., 110., 62., 34.][level] } else { 170. };
            let flip_key = key(format!("flip{round}.{i}"));
            let dragged = grip.filter(|g| held && what == 1 && g.moved && !calm).map(|g| g.by());
            let flip = match dragged {
                Some((dx, _)) if !now.up => {
                    let at = (dx.abs() / (card.0 * 1.05)).min(1.);
                    hold(flip_key, at, 0., window, cx);
                    at
                }
                _ => spring(flip_key, if flipped { 1. } else { 0. }, stiff, 0.004, window, cx),
            };
            let (x_key, y_key) = (key(format!("x{round}.{i}")), key(format!("y{round}.{i}")));
            let (x, y) = match dragged {
                Some((dx, dy)) if now.up => {
                    let (x, y) = (seat.0 + dx, seat.1 + dy * 0.35);
                    hold(x_key, x, 0., window, cx);
                    hold(y_key, y, 0., window, cx);
                    (x, y)
                }
                _ => (
                    spring(x_key, seat.0, 190., 0.4, window, cx),
                    spring(y_key, seat.1, 190., 0.4, window, cx),
                ),
            };
            let scale = spring(key(format!("s{round}.{i}")), seat.2, 190., 0.002, window, cx);
            let shown = match now.phase {
                Phase::Sealed => false,
                Phase::Cards => i < now.at + 3,
                Phase::End => true,
            };
            if !shown {
                continue;
            }
            let over = (std::f32::consts::PI * flip).sin();
            let scale = scale * (1. + over * 0.07);
            let (w, h) = (card.0 * scale, card.1 * scale);
            let narrow = (w * (std::f32::consts::PI * flip).cos().abs()).max(2.);
            let corner = card_corner(w).min(px(narrow / 2.));
            let face = if flip > 0.5 { &one.card.face } else { &self.back };
            let element = div()
                .id(key(format!("card{i}")))
                .absolute()
                .left(px(mx + x - narrow / 2.))
                .top(px(my + y - over * 12. - h / 2.))
                .w(px(narrow))
                .h(px(h))
                .overflow_hidden()
                .rounded(corner)
                .shadow(vec![shadow(0., 4., 12., 0., gpui::Hsla::from(gpui::rgb(0x140c14)).opacity(0.26), false)])
                .child(face(size(px(narrow), px(h)), corner))
                .child(div().absolute().inset_0().rounded(corner).bg(hex(0x100c18).opacity(over * over * 0.4)))
                .when(held, |d| d.cursor_grab().role(Role::Image).aria_label(if now.up { one.card.name.clone() } else { "A card, face down".into() }));
            let element = if held { take(element, &hand, 1) } else { element };
            // The pile keeps its order while it is laid out: the card on top stays on top.
            let order = match (i < now.at, ended) {
                (true, true) => 20 + i,
                (true, false) => 40 + n + i,
                _ => 40 + n - i,
            };
            drawn.push((order, element.into_any_element()));
            if ended {
                let seat = (seats[i].0, seats[i].1 - 26., seats[i].2);
                let (cw, ch) = (card.0 * seat.2, card.1 * seat.2);
                let fade = if calm { 1. } else { ((waited.as_secs_f32() - 0.3 - i as f32 * 0.038) / 0.3).clamp(0., 1.) };
                let said = div()
                    .absolute()
                    .left(px(mx + seat.0 - cw / 2. - 8.))
                    .top(px(my + seat.1 + ch / 2.))
                    .w(px(cw + 16.))
                    .h(px(28.))
                    .flex()
                    .items_center()
                    .justify_center()
                    .gap(px(6.))
                    .opacity(fade)
                    .text_size(px(12.))
                    .font_weight(FontWeight::BOLD)
                    .children(one.rarity.map(|r| div().size(px(8.)).flex_none().rounded_full().bg(r.colour())))
                    .children(one.rarity.map(Rarity::label))
                    .children(one.mark.clone().map(|m| {
                        div().px(px(6.)).rounded(s.r_tag).bg(c.primary).text_color(c.primary_foreground).text_size(px(10.)).child(m)
                    }));
                places.push(said.into_any_element());
                if let Some(on) = self.on_card.clone() {
                    let press = key(format!("press{i}"));
                    let (focus, ringed) = focus_of(&press, window, cx);
                    let name = one.card.id.clone();
                    places.push(
                        div()
                            .id(press)
                            .role(Role::Button)
                            .aria_label(one.card.name.clone())
                            .track_focus(&focus.tab_stop(true))
                            .absolute()
                            .left(px(mx + seat.0 - cw / 2.))
                            .top(px(my + seat.1 - ch / 2.))
                            .w(px(cw))
                            .h(px(ch))
                            .cursor_pointer()
                            .when(ringed, |d| d.child(ring(&t, card_corner(cw), px(2.))))
                            .on_click(move |_, window, cx| on(&name, window, cx))
                            .into_any_element(),
                    );
                }
            }
        }
        drawn.sort_by_key(|d| d.0);

        // The packs: the one being opened in front, the next ones behind it.
        let opened = now.phase != Phase::Sealed;
        let reach = 0.45 * (wrap.0 * 0.985 + wrap.1 * 0.174);
        let step = (wrap.0 * 0.17).min((wide / 2. - reach - 6.) / 2.).max(0.);
        let fallen = since(key("fall".into()), (round, opened), Duration::from_millis(900), window, cx).as_secs_f32();
        let fallen = if calm { 1. } else { (fallen / 0.76).min(1.) };
        let mut behind: Vec<AnyElement> = vec![];
        let mut front: Option<AnyElement> = None;
        for which in (index..total.min(index + 3)).rev() {
            let one = &self.packs[which];
            let seat = (which - index) as f32;
            let off = if opened && seat > 0. { wide / 2. + wrap.0 * 0.8 } else { 0. };
            let x = spring(key(format!("pack-x{which}")), seat * step + off, 120., 0.5, window, cx);
            let y = spring(key(format!("pack-y{which}")), seat * -7., 120., 0.5, window, cx);
            let scale = spring(key(format!("pack-s{which}")), 1. - seat * 0.05, 120., 0.002, window, cx);
            let (w, h) = (wrap.0 * scale, wrap.1 * scale);
            let tear = h * 0.115;
            let place = |y_more: f32| {
                div().absolute().left(px(mx + x - w / 2.)).top(px(my + y - 20. - h / 2. + y_more)).w(px(w)).h(px(h))
            };
            if seat > 0. {
                behind.push(
                    place(0.)
                        .shadow(vec![shadow(0., 14., 24., -6., gpui::Hsla::from(gpui::rgb(0x140c14)).opacity(0.3), false)])
                        .child(wrapper(one, w, h))
                        .child(seals(one.colour, w, h, true, true, 0., w))
                        .child(div().absolute().inset_0().bg(gpui::black().opacity(seat * 0.12)))
                        .into_any_element(),
                );
                continue;
            }
            if opened && fallen >= 1. {
                continue;
            }
            // A part of the wrapper: the slice from `x0, y0` of the print, `sw` by `sh`.
            let slice = |x0: f32, y0: f32, sw: f32, sh: f32| {
                div()
                    .absolute()
                    .left(px(x0))
                    .top(px(y0))
                    .w(px(sw))
                    .h(px(sh))
                    .overflow_hidden()
                    .child(div().absolute().left(px(-x0)).top(px(-y0)).child(wrapper(one, w, h)))
            };
            let mut body = place(if opened { fallen * fallen * h * 1.3 } else { 0. })
                .id(key("pack".into()))
                .opacity(if opened { 1. - fallen * fallen } else { 1. });
            if torn <= 0. && !opened {
                body = body
                    .child(slice(0., 0., w, h))
                    .child(seals(one.colour, w, h, true, true, 0., w));
            } else {
                body = body
                    .child(slice(0., tear, w, h - tear))
                    .child(seals(one.colour, w, h, false, true, 0., w));
                // Of the strip, what is not yet torn lies on; the rest curls up.
                if !opened {
                    let stays = w * (1. - torn);
                    let from = if side > 0. { 0. } else { w - stays };
                    body = body
                        .child(slice(from, 0., stays, tear))
                        .child(seals(one.colour, w, h, true, false, from, from + stays))
                        .child(curled(w, tear, torn, side));
                }
            }
            if !opened {
                body = body.cursor_grab();
                body = take(body, &hand, 0);
            }
            front = Some(body.into_any_element());
        }

        let words: SharedString = match now.phase {
            Phase::Sealed => format!("{}, sealed", pack.label).into(),
            Phase::Cards => match top {
                Some(card) if now.up => {
                    let rare = card.rarity.map_or(String::new(), |r| format!(", {}", r.label()));
                    format!("Card {} of {n}: {}{rare}", now.at + 1, card.card.name).into()
                }
                _ => format!("Card {} of {n}, face down", now.at + 1).into(),
            },
            Phase::End => format!("{n} cards from {}", pack.label).into(),
        };
        let main: Option<(SharedString, Done)> = match now.phase {
            Phase::Sealed => Some(("Tear it open".into(), tear_off.clone())),
            Phase::Cards => {
                let go = go.clone();
                let (label, did) = if !now.up {
                    ("Turn it over", Did::Turn)
                } else if now.at + 1 < n {
                    ("Next card", Did::Next)
                } else {
                    ("See them all", Did::Next)
                };
                Some((label.into(), Rc::new(move |window, cx| go(did, window, cx))))
            }
            Phase::End => {
                let state = state.clone();
                let begin = move |pack: usize, cx: &mut App| {
                    state.update(cx, |o, cx| {
                        *o = Opening { pack, round: o.round + 1, burst: o.burst, ..Opening::default() };
                        cx.notify();
                    })
                };
                if left > 0 {
                    Some((format!("Next pack, {left} left").into(), Rc::new(move |_, cx| begin(index + 1, cx))))
                } else {
                    self.finish.map(|(label, on)| {
                        let done: Done = Rc::new(move |window, cx| {
                            begin(0, cx);
                            on(window, cx)
                        });
                        (label, done)
                    })
                }
            }
        };
        let let_go = {
            let (state, go, tear_off) = (state.clone(), go.clone(), tear_off.clone());
            let width = wrap.0;
            let from_x = f32::from(at_box.left()) + mx - wrap.0 / 2.;
            move |what: usize, g: &super::show_kit::Grip, window: &mut Window, cx: &mut App| {
                let o = state.read(cx);
                let (flow_now, torn) = (o.flow, o.torn);
                if what == 0 {
                    if flow_now.phase != Phase::Sealed {
                        return;
                    }
                    if !g.moved || cx.reduce_motion() {
                        let side = if f32::from(g.from.x) - from_x < width / 2. { -1. } else { 1. };
                        state.update(cx, |o, _| {
                            if o.side == 0. {
                                o.side = side;
                            }
                        });
                        tear_off(window, cx)
                    } else if torn > 0.7 {
                        tear_off(window, cx)
                    }
                } else if !flow_now.up {
                    let dx = g.by().0.abs();
                    if !g.moved || cx.reduce_motion() || dx > width * 0.42 || g.speed.0.abs() > width * 1.6 {
                        go(Did::Turn, window, cx)
                    } else {
                        state.update(cx, |_, cx| cx.notify())
                    }
                } else if !g.moved || g.by().0.abs() > width * 0.3 || g.speed.0.abs() > 600. {
                    go(Did::Next, window, cx)
                } else {
                    state.update(cx, |_, cx| cx.notify())
                }
            }
        };
        let shower = burst_of.filter(|_| !calm && bursts > 0).and_then(|r| {
            let wait = [0., 0.2, 0.33, 0.52][r.level()];
            let passed = since(key("burst".into()), bursts, Duration::from_millis(2400), window, cx).as_secs_f32();
            let count = [0, 14, 30, 54][r.level()];
            (passed >= wait && passed < 2.4).then(|| {
                div().absolute().left_0().right_0().top(px(my + TOP - h)).h(px(h * 2.)).child(confetti(
                    r.colour(),
                    count,
                    h * 0.8,
                    passed - wait,
                ))
            })
        });
        let skip = (now.phase == Phase::Cards && now.at + 1 < n).then(|| {
            let go = go.clone();
            Button::new(key("skip".into()), "Skip to all")
                .variant(ButtonVariant::Outline)
                .on_click(move |_, window, cx| go(Did::Skip, window, cx))
        });
        div()
            .id(self.id.clone())
            .role(Role::Group)
            .aria_label(format!("Open {}", pack.label))
            .relative()
            .w_full()
            .h(px(high))
            .overflow_hidden()
            .rounded(s.r_box.min(px(18.)))
            .bg(c.muted)
            .text_color(c.foreground)
            .on_prepaint(keep)
            .when(width > 0., |d| {
                d.children(below)
                    .children(behind)
                    .children(drawn.into_iter().map(|d| d.1))
                    .children(front)
                    .children(shower)
                    .children(places)
            })
            .child(
                div()
                    .absolute()
                    .left_0()
                    .right_0()
                    .bottom(px(14.))
                    .flex()
                    .justify_center()
                    .gap(px(8.))
                    .children(main.map(|(label, run)| {
                        Button::new(key("main".into()), label).on_click(move |_, window, cx| run(window, cx))
                    }))
                    .children(skip),
            )
            .child(
                div()
                    .absolute()
                    .left_0()
                    .right_0()
                    .top(px(12.))
                    .flex()
                    .flex_col()
                    .items_center()
                    .text_size(t.metrics.fs_small)
                    .font_weight(FontWeight::SEMIBOLD)
                    .text_color(if big { gpui::white() } else { c.muted_foreground })
                    .child(words)
                    .when(now.phase == Phase::Sealed, |d| {
                        d.child(div().font_weight(FontWeight::NORMAL).child("Pull along the upper edge, from either side"))
                    }),
            )
            .child(follow(&hand, let_go))
            .into_any_element()
    }
}

#[cfg(test)]
mod tests {
    use super::{Did, Flow, Phase, flow, spread};
    #[test]
    fn the_cards_come_one_after_another() {
        let open = flow(Flow::default(), Did::Open, 2);
        assert_eq!(open.phase, Phase::Cards);
        assert_eq!(flow(open, Did::Next, 2), open, "face down, it stays");
        let second = flow(flow(open, Did::Turn, 2), Did::Next, 2);
        assert_eq!((second.at, second.up), (1, false));
        assert_eq!(flow(flow(second, Did::Turn, 2), Did::Next, 2).phase, Phase::End);
        assert_eq!(flow(open, Did::Skip, 2).phase, Phase::End);
    }
    #[test]
    fn all_cards_fit() {
        let seats = spread(5, 600., 460., (220., 308.));
        assert_eq!(seats.len(), 5);
        assert!(seats.iter().all(|s| s.0.abs() + 220. * s.2 / 2. <= 300.));
    }
}
