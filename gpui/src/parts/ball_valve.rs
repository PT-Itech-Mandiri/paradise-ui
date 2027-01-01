use super::base::Give;
use super::machine::{Enamel, Phase, grip_of, gripped, oval, paint};
use crate::colour::hex;
use crate::draw::{Pen, arc_points, drawing, rounded, turn};
use crate::motion::{cycle, hold, spring};
use crate::skin::{focus_of, ring};
use crate::Theme;
use gpui::prelude::*;
use gpui::{App, ContentMask, ElementId, FontWeight, Hsla, Role, SharedString, Toggled, Window, black, div, point, px, size};
use std::rc::Rc;
use std::time::Duration;

const WIDE: f32 = 256.;
const HIGH: f32 = 160.;
/// Where the picture's middle of the pipe lies in the canvas, and the hub the lever turns about.
const MID: (f32, f32) = (104., 84.);
const HUB: (f32, f32) = (97., 84.);

/// A quarter-turn valve in a pipe, for what runs until somebody stops it. The lever along the pipe means open, across it
/// means shut, and the glass on the right shows whether something flows. Turn it or press it. You keep the value.
#[derive(IntoElement)]
pub struct BallValve {
    id: ElementId,
    label: SharedString,
    shut: SharedString,
    open_words: SharedString,
    open: bool,
    tone: Enamel,
    disabled: bool,
    on_change: Option<Give<bool>>,
}
impl BallValve {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            shut: "Shut".into(),
            open_words: "Open".into(),
            open: false,
            tone: Enamel::Yellow,
            disabled: false,
            on_change: None,
        }
    }
    /// What it says under the pipe when it is shut and when it is open.
    pub fn hint(mut self, shut: impl Into<SharedString>, open: impl Into<SharedString>) -> Self {
        (self.shut, self.open_words) = (shut.into(), open.into());
        self
    }
    pub fn open(mut self, open: bool) -> Self {
        self.open = open;
        self
    }
    pub fn tone(mut self, tone: Enamel) -> Self {
        self.tone = tone;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for BallValve {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, live, open) = (&t.colours, !self.disabled, self.open);
        let grip = grip_of(&self.id, window, cx);
        let to = if open { 1_f32 } else { 0. };
        let turning: ElementId = (self.id.clone(), "turn").into();
        let at = {
            let g = grip.read(cx);
            if g.held && g.moved {
                let at = g.value;
                hold(turning.clone(), at, 0., window, cx);
                at
            } else {
                spring(turning.clone(), to, 300., 0.002, window, cx)
            }
        };
        let wave = if open && !cx.reduce_motion() {
            cycle((self.id.clone(), "wave"), Duration::from_millis(700), window, cx) * 24.
        } else {
            0.
        };
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let lever = paint(self.tone, &t);
        let dark = t.dark;
        let picture = drawing(move |pen| valve(pen, at, wave, lever.cap, lever.wall, dark));
        let flip = {
            let then = self.on_change.clone();
            Rc::new(move |to: bool, window: &mut Window, cx: &mut App| {
                if to != open
                    && let Some(then) = &then
                {
                    then(&to, window, cx)
                }
            })
        };
        let press = flip.clone();
        let pipe = div()
            .id(self.id.clone())
            .role(Role::Switch)
            .aria_label(self.label.clone())
            .aria_toggled(if open { Toggled::True } else { Toggled::False })
            .relative()
            .w(px(WIDE))
            .h(px(HIGH))
            .rounded(px(14.))
            .child(picture.size_full())
            .when(ringed, |d| d.child(ring(&t, px(14.), px(0.))))
            .when(live, |d| {
                d.cursor_pointer()
                    .track_focus(&focus.tab_stop(true))
                    .on_click(move |_, window, cx| press(!open, window, cx))
            });
        let pipe = if live {
            let (held, drag) = (grip.clone(), flip);
            gripped(pipe, &self.id, &grip, move |pull, window, cx| {
                // The finger turns about a point left of the middle, where the hub is.
                let finger = pull.y.atan2(pull.x + 24.).to_degrees();
                match pull.phase {
                    Phase::Down => held.update(cx, |g, _| {
                        (g.last, g.start) = (finger, to * 90.);
                        g.value = to;
                    }),
                    Phase::Move => held.update(cx, |g, _| {
                        let round = (finger - g.last + 540.) % 360. - 180.;
                        (g.start, g.last) = (g.start + round, finger);
                        g.value = (g.start / 90.).clamp(-0.04, 1.04);
                    }),
                    Phase::Up => {
                        let (moved, value) = {
                            let g = held.read(cx);
                            (g.moved, g.value)
                        };
                        if moved {
                            drag(value > 0.5, window, cx)
                        }
                    }
                }
            })
        } else {
            pipe
        };
        let words = if open { self.open_words } else { self.shut };
        div()
            .flex()
            .flex_col()
            .flex_none()
            .items_center()
            .gap(px(4.))
            .when(self.disabled, |d| d.opacity(0.5).cursor_not_allowed())
            .child(pipe)
            .child(div().text_size(px(14.)).font_weight(FontWeight::BOLD).child(self.label))
            .child(
                div().text_size(px(12.)).font_weight(FontWeight::SEMIBOLD).text_color(c.foreground.opacity(0.75)).child(words),
            )
    }
}
fn valve(pen: &mut Pen, at: f32, wave: f32, cap: Hsla, wall: Hsla, dark: bool) {
    // From the numbers of the web drawing, whose middle is the middle of the pipe.
    let p = |x: f32, y: f32| (x + MID.0, y + MID.1);
    let r = |pen: &mut Pen, x: f32, y: f32, w: f32, h: f32, r: f32, colour: Hsla| {
        pen.rect(x + MID.0, y + MID.1, w, h, r, colour)
    };
    let shade = |a: f32| black().opacity(a);
    let pick = |light: u32, night: u32| hex(if dark { night } else { light });
    pen.fill(&oval(p(24., 35.), 118., 6.), shade(0.14));
    r(pen, -100., -19., 248., 38., 0., pick(0x9097A0, 0x737981));
    r(pen, -100., 5., 248., 14., 0., shade(0.2));
    r(pen, 74., -12., 52., 24., 5., hex(0x25282D));
    let flow = (at * 1.4 - 0.25).clamp(0., 1.);
    if flow > 0. {
        let glass = gpui::Bounds::new(pen.bounds.origin + point(px(MID.0 + 76.), px(MID.1 - 10.)), size(px(48.), px(20.)));
        pen.window.with_content_mask(Some(ContentMask { bounds: glass }), |window| {
            let mut pen = Pen { bounds: pen.bounds, window };
            r(&mut pen, 76., -10., 48., 20., 0., hex(0x2F8F8A).opacity(flow));
            for i in -1..3 {
                let x = 76. + i as f32 * 24. + wave;
                let points: Vec<_> = [(0., -10.), (9., -10.), (16., 0.), (9., 10.), (0., 10.), (7., 0.)]
                    .iter()
                    .map(|&(dx, dy)| p(x + dx, dy))
                    .collect();
                pen.fill(&points, hex(0x1F6A67).opacity(flow));
            }
        });
    }
    for x in [-74., 50.] {
        for y in [-26., 19.] {
            r(pen, x - 4., y, 18., 7., 1.5, hex(0x4B4F57));
        }
        r(pen, x, -31., 10., 62., 2., pick(0xA3A9B1, 0x858B94));
        r(pen, x, 8., 10., 23., 2., shade(0.2));
    }
    r(pen, -64., -27., 114., 54., 9., pick(0x7C828B, 0x646A73));
    r(pen, -64., 9., 114., 18., 9., shade(0.18));
    pen.disc(p(-7., 0.), 31., pick(0x8A9099, 0x70767F));
    pen.disc(p(-7., 0.), 24., pick(0x6B7179, 0x555B63));
    let deg = -90. + at * 90.;
    let spin = |points: Vec<(f32, f32)>, by: (f32, f32)| -> Vec<(f32, f32)> {
        points
            .iter()
            .map(|&(x, y)| {
                let (x, y) = turn((x + HUB.0, y + HUB.1), HUB, deg);
                (x + by.0, y + by.1)
            })
            .collect()
    };
    // The boss round the hub, then the long nose with its round end.
    let body = |far: f32| {
        let mut all = vec![(-15., -11.), (25., -11.), (37., -9.)];
        all.extend(arc_points((far, 0.), 9., 0., 180.));
        all.extend([(37., 9.), (25., 11.)]);
        all.extend(arc_points((-15., 0.), 11., 180., 360.));
        all
    };
    pen.fill(&spin(body(95.), (3., 8.)), shade(0.24));
    pen.fill(&spin(body(45.), (0., 4.)), hex(0x5B6068));
    pen.fill(&spin(body(45.), (0., 0.)), pick(0xAAB0B8, 0x8C929B));
    pen.fill(&spin(rounded(42., -10.5, 60., 21., 8.), (0., 0.)), wall);
    pen.fill(&spin(rounded(42., -10.5, 60., 17., 8.), (0., 0.)), cap);
    for x in [58., 67., 76., 85.] {
        pen.fill(&spin(rounded(x, -7., 2.6, 10., 1.3), (0., 0.)), wall);
    }
    let hex_nut = [(-9.5, 0.), (-4.75, -8.2), (4.75, -8.2), (9.5, 0.), (4.75, 8.2), (-4.75, 8.2)];
    pen.fill(&hex_nut.map(|(x, y)| (x + HUB.0, y + HUB.1)), hex(0x4B4F57));
    pen.disc(HUB, 4., hex(0x6B7179));
}
