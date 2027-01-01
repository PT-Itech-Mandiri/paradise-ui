use super::key_paint::{CapTone, Haul, haul, housing, plate_shadow, round};
use crate::Theme;
use crate::colour::hex;
use crate::draw::{around, drawing, rounded, turn};
use crate::motion::{cycle, hold, spring};
use crate::skin::{focus_of, ring};
use gpui::prelude::*;
use gpui::{App, ElementId, Entity, FontWeight, SharedString, Task, Window, black, div, px};
use std::rc::Rc;
use std::time::Duration;

/// The cord hangs this long, and trips the switch when it is pulled this much further.
const LONG: f32 = 62.;
const TRIP: f32 = 34.;

#[derive(Default)]
struct Cord {
    /// Pull and swing under the finger.
    held: Option<(f32, f32)>,
    /// A click pulls it down for a moment.
    dipped: bool,
    busy: bool,
    /// Let go after a pull: it swings once.
    kick: bool,
    run: Option<Task<()>>,
}
type Pull = Rc<dyn Fn(&mut Window, &mut App) -> Task<bool>>;

/// A cord to pull for something fresh: new prices, new orders. What it calls begins when it is let go past the click. The
/// wheel in the box turns until the task is through.
#[derive(IntoElement)]
pub struct PullCord {
    id: ElementId,
    label: SharedString,
    note: Option<SharedString>,
    tone: CapTone,
    under: bool,
    disabled: bool,
    on_pull: Option<Pull>,
}
impl PullCord {
    /// `label` says what a pull does.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), note: None, tone: CapTone::Red, under: false, disabled: false, on_pull: None }
    }
    /// A second line, such as when it was last done.
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    pub fn tone(mut self, tone: CapTone) -> Self {
        self.tone = tone;
        self
    }
    /// The words stand under the cord, which takes no more room than the cord itself.
    pub fn words_under(mut self) -> Self {
        self.under = true;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    /// The wheel turns until the task is through.
    pub fn on_pull(mut self, then: impl Fn(&mut Window, &mut App) -> Task<bool> + 'static) -> Self {
        self.on_pull = Some(Rc::new(then));
        self
    }
}
fn call(state: &Entity<Cord>, pull: &Option<Pull>, window: &mut Window, cx: &mut App) {
    let Some(pull) = pull else { return };
    let task = pull(window, cx);
    let after = state.clone();
    let run = window.spawn(cx, async move |cx| {
        task.await;
        cx.update(|_, cx| after.update(cx, |c, cx| (c.busy, _) = (false, cx.notify()))).ok();
    });
    state.update(cx, |c, cx| {
        (c.busy, c.run) = (true, Some(run));
        cx.notify();
    });
}
impl RenderOnce for PullCord {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let h = housing(&t);
        let paint = self.tone.paint(&t);
        let state = window.use_keyed_state((self.id.clone(), "cord"), cx, |_, _| Cord::default());
        let (held, dipped, busy) = {
            let c = state.read(cx);
            (c.held, c.dipped, c.busy)
        };
        if state.read(cx).kick {
            state.update(cx, |c, _| c.kick = false);
            hold((self.id.clone(), "swing"), 0.05, 160., window, cx);
        }
        let (pull, swing) = match held {
            Some((pull, swing)) => {
                hold((self.id.clone(), "pull"), pull, 0., window, cx);
                hold((self.id.clone(), "swing"), swing, 0., window, cx);
                (pull, swing)
            }
            None => (
                spring((self.id.clone(), "pull"), if dipped { TRIP + 3. } else { 0. }, 420., 0.1, window, cx),
                spring((self.id.clone(), "swing"), 0., 70., 0.02, window, cx),
            ),
        };
        let wheel_at = if busy && !cx.reduce_motion() {
            cycle((self.id.clone(), "wheel"), Duration::from_millis(900), window, cx) * 360.
        } else {
            pull * 4.
        };
        let off = self.disabled || busy;
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let (dim, body) = (h.body_dim, h.body);

        let wheel = drawing(move |pen| {
            let centre = (20., 20.);
            pen.disc(centre, 18., dim);
            pen.disc(centre, 15., hex(0x5d626a));
            for deg in [90., 210., 330.] {
                pen.disc(around(centre, 8., deg + wheel_at), 4.2, body);
            }
            pen.disc(centre, 2.6, dim);
        })
        .size(px(40.));
        let box_top = div()
            .relative()
            .flex()
            .items_center()
            .justify_center()
            .w(px(72.))
            .h(px(58.))
            .rounded(round(&t, 1.1, 4., 13.))
            .bg(h.body)
            .shadow(plate_shadow(&t, &h))
            .child(wheel);
        // The cord and its bead, swung about the point under the box.
        let ground = black().opacity(if t.dark { 0.5 } else { 0.2 });
        let rope = drawing(move |pen| {
            let top = (36., 0.);
            let swung = |points: Vec<(f32, f32)>| -> Vec<(f32, f32)> { points.into_iter().map(|p| turn(p, top, swing)).collect() };
            let end = LONG + pull;
            pen.line(&swung(vec![top, (36., end)]), 3., hex(0x9a855f));
            let mut y = 2.;
            while y < end - 8. {
                pen.line(&swung(vec![(34.5, y + 2.5), (37.5, y)]), 1.6, hex(0x6f5d40));
                y += 5.;
            }
            let bead = end - 5.;
            pen.fill(&swung(rounded(23., bead + 18., 26., 25., 11.)), ground);
            pen.fill(&swung(rounded(21., bead + 3., 30., 40., 14.)), paint.wall);
            pen.fill(&swung(rounded(21., bead, 30., 40., 14.)), paint.cap);
            pen.line(&swung(vec![(47., bead + 9.), (47., bead + 31.)]), 4., paint.dim);
            pen.line(&swung(vec![(22., bead + 18.), (50., bead + 18.)]), 2.5, paint.wall);
            pen.line(&swung(vec![(22., bead + 24.), (50., bead + 24.)]), 2.5, paint.wall);
        })
        .absolute()
        .top(px(54.))
        .left_0()
        .w(px(72.))
        .h(px(140.));
        let (click, then) = (state.clone(), self.on_pull.clone());
        let grab = gpui_base::Button::new(self.id.clone())
            .track_focus(&focus)
            .accessibility_label(if busy { SharedString::from("On its way") } else { self.label.clone() })
            .disabled(self.disabled)
            .when(!off, |d| {
                d.on_click(move |_, window, cx| {
                    if click.read(cx).dipped {
                        return;
                    }
                    let (state, then) = (click.clone(), then.clone());
                    let back = window.spawn(cx, async move |cx| {
                        cx.background_executor().timer(Duration::from_millis(170)).await;
                        cx.update(|window, cx| {
                            state.update(cx, |c, cx| (c.dipped, c.kick, _) = (false, true, cx.notify()));
                            call(&state, &then, window, cx)
                        })
                        .ok();
                    });
                    click.update(cx, |c, cx| {
                        (c.dipped, c.run) = (true, Some(back));
                        cx.notify();
                    })
                })
            })
            .absolute()
            .top(px(54.))
            .left(px(14.))
            .w(px(44.))
            .h(px(112.))
            .rounded(px(10.))
            .map(|d| if off { d.cursor_not_allowed() } else { d.cursor_grab() })
            // The line of the keyboard begins under the box, which would cover its top.
            .when(ringed, |d| d.child(div().absolute().top(px(10.)).left_0().right_0().bottom_0().child(ring(&t, px(10.), px(3.)))));
        let (dragged, then) = (state, self.on_pull.clone());
        let grab = haul(grab, &(self.id.clone(), "drag").into(), !off, window, cx, move |phase, by, window, cx| match phase {
            Haul::Move if by.moved => dragged.update(cx, |c, cx| {
                let far = by.dy.max(-6.);
                // Light until the switch, stiff behind it.
                let at = if far < TRIP { far } else { TRIP + (1. - (-(far - TRIP) / 40.).exp()) * 14. };
                let swing = (-by.dx).atan2(LONG + at).to_degrees().clamp(-24., 24.);
                c.held = Some((at, swing));
                cx.notify();
            }),
            Haul::End => {
                let Some((at, _)) = dragged.update(cx, |c, cx| (c.held.take(), cx.notify()).0) else { return };
                if at >= TRIP - 1. {
                    call(&dragged, &then, window, cx);
                    // A little swing when it is let go.
                    dragged.update(cx, |c, _| c.kick = true);
                }
            }
            _ => {}
        });
        let column = div().relative().flex_none().w(px(72.)).h(px(176.)).child(rope).child(box_top).child(grab);
        let said: SharedString =
            if busy { "On its way".into() } else { self.note.clone().unwrap_or_else(|| "Pull and let go".into()) };
        let words = div()
            .flex()
            .flex_col()
            .gap(px(2.))
            .map(|d| if self.under { d.items_center() } else { d.pt(px(10.)) })
            .child(div().text_size(px(14.)).line_height(px(20.)).font_weight(FontWeight::BOLD).child(self.label))
            .child(div().text_size(px(12.)).line_height(px(16.)).text_color(t.colours.foreground.opacity(0.75)).child(said));
        div()
            .flex()
            .flex_none()
            .map(|d| if self.under { d.flex_col().items_center() } else { d.items_start().gap(px(12.)) })
            .when(self.disabled, |d| d.opacity(0.5))
            .child(column)
            .child(words)
    }
}
