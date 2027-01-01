use super::show_kit::{CardFace, bounds_of, card_corner, follow, hand_of, take};
use super::tilt_card::foil;
use crate::colour::{hex, mix};
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use crate::{Button, ButtonVariant, Dialog, DialogState, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, Hsla, Pixels, Role, SharedString, Size, Window, anchored, deferred, div, point, px, size};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// A card one can pick up. It comes from its place to the middle of the window, is turned in the hand to see its back, and
/// goes back to where it was. Drag to turn it, throw it round, or use the button and the arrow keys. Escape and a press beside
/// it put it back. With less movement it is simply there.
#[derive(IntoElement)]
pub struct CardInspector {
    id: ElementId,
    name: SharedString,
    front: CardFace,
    back: CardFace,
    ratio: f32,
    width: f32,
    size: f32,
    edge: Hsla,
    foil: bool,
    note: Option<SharedString>,
    turn_label: SharedString,
    put_label: SharedString,
    on_open_change: Option<OnOpen>,
}
type OnOpen = Rc<dyn Fn(bool, &mut Window, &mut App)>;
impl CardInspector {
    /// What is on both sides, each drawn to fill the size it is given.
    pub fn new<A: IntoElement, B: IntoElement>(
        id: impl Into<ElementId>,
        name: impl Into<SharedString>,
        front: impl Fn(Size<Pixels>, Pixels) -> A + 'static,
        back: impl Fn(Size<Pixels>, Pixels) -> B + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            name: name.into(),
            front: Rc::new(move |s, r| front(s, r).into_any_element()),
            back: Rc::new(move |s, r| back(s, r).into_any_element()),
            ratio: 5. / 7.,
            width: 160.,
            size: 400.,
            edge: hex(0xefe6d2),
            foil: false,
            note: None,
            turn_label: "Turn it over".into(),
            put_label: "Put it back".into(),
            on_open_change: None,
        }
    }
    /// Taken up, or on its way back.
    pub fn on_open_change(mut self, on: impl Fn(bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_open_change = Some(Rc::new(on));
        self
    }
    /// Width of a card for a height of 1.
    pub fn ratio(mut self, ratio: f32) -> Self {
        self.ratio = ratio;
        self
    }
    /// How wide it lies in the page.
    pub fn width(mut self, width: f32) -> Self {
        self.width = width;
        self
    }
    /// The widest it gets in the hand.
    pub fn size(mut self, size: f32) -> Self {
        self.size = size;
        self
    }
    /// The colour of the card seen from the side.
    pub fn edge(mut self, edge: Hsla) -> Self {
        self.edge = edge;
        self
    }
    pub fn foil(mut self, foil: bool) -> Self {
        self.foil = foil;
        self
    }
    /// Under the card.
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    pub fn labels(mut self, turn: impl Into<SharedString>, put: impl Into<SharedString>) -> Self {
        (self.turn_label, self.put_label) = (turn.into(), put.into());
        self
    }
}
/// Which side one sees at `turn` degrees: 0 the front, 1 the back.
fn side_at(turn: f32) -> usize {
    ((turn / 180.).round().abs() as usize) % 2
}
/// Where a card that is let go comes to rest: the side that is nearer, or the next one when it was thrown round.
fn settle(turn: f32, speed: f32) -> f32 {
    ((turn + (speed * 0.12).clamp(-170., 170.)) / 180.).round() * 180.
}
#[derive(Clone, Copy, Default, PartialEq)]
enum Phase {
    #[default]
    Home,
    Out,
    Back,
}
#[derive(Default)]
struct Look {
    phase: Phase,
    turn: f32,
    from: f32,
    /// Just taken up: it starts from its place.
    fresh: bool,
}
/// The card as it is at `turn`: flat, and as narrow as it would look.
struct Shown {
    front: CardFace,
    back: CardFace,
    edge: Hsla,
    foil: bool,
}
impl Shown {
    fn draw(&self, wide: f32, high: f32, turn: f32) -> gpui::Div {
        let (sin, cos) = turn.to_radians().sin_cos();
        let narrow = (wide * cos.abs()).max(2.);
        let corner = card_corner(wide).min(px(narrow / 2.));
        let side = side_at(turn);
        let face = if side == 0 { &self.front } else { &self.back };
        div()
            .relative()
            .w(px(wide))
            .h(px(high))
            // The side of the board, seen as it stands on its edge.
            .child(
                div()
                    .absolute()
                    .left(px((wide - narrow) / 2. - sin * 3.4))
                    .top_0()
                    .w(px(narrow))
                    .h(px(high))
                    .rounded(corner)
                    .bg(mix(self.edge, hex(0x4a3b2c), 0.14)),
            )
            .child(
                div()
                    .absolute()
                    .left(px((wide - narrow) / 2.))
                    .top_0()
                    .w(px(narrow))
                    .h(px(high))
                    .overflow_hidden()
                    .rounded(corner)
                    .child(face(size(px(narrow), px(high)), corner))
                    .when(self.foil && side == 0, |d| d.child(foil(sin * 1.4, 0., f32::from(corner))))
                    // A side that turns away gets darker.
                    .child(div().absolute().inset_0().rounded(corner).bg(hex(0x100c18).opacity(sin * sin * 0.5))),
            )
    }
}
impl RenderOnce for CardInspector {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let dialog = window.use_keyed_state((self.id.clone(), "dialog"), cx, |_, cx| DialogState::new(cx));
        let look = window.use_keyed_state((self.id.clone(), "look"), cx, |_, _| Look::default());
        let (place, keep) = bounds_of((self.id.clone(), "place"), window, cx);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let hand = hand_of(self.id.clone(), window, cx);
        let grip = hand.read(cx).grip.filter(|g| g.moved);
        let calm = cx.reduce_motion();
        let open = dialog.read(cx).is_open();
        // Closed by Escape or otherwise: it goes home.
        if !open && look.read(cx).phase == Phase::Out {
            if let Some(on) = self.on_open_change.clone() {
                window.defer(cx, move |window, cx| on(false, window, cx));
            }
            look.update(cx, |l, cx| {
                l.phase = if calm { Phase::Home } else { Phase::Back };
                l.turn = (l.turn / 360.).round() * 360.;
                cx.notify();
            });
        }
        let phase = look.read(cx).phase;
        let view = window.viewport_size();
        let (vw, vh) = (f32::from(view.width), f32::from(view.height));
        let wide = self.size.min(vw * 0.82).min((vh - 250.) * self.ratio).max(40.);
        let high = wide / self.ratio;
        let top = ((vh - high - 150.) / 2.).max(16.);
        let home = (f32::from(place.left()), f32::from(place.top()), f32::from(place.size.width).max(1.) / wide);
        let middle = ((vw - wide) / 2., top, 1_f32);
        let key = |name: &'static str| ElementId::from((self.id.clone(), name));
        let width_px = self.width;
        let shown = Rc::new(Shown { front: self.front, back: self.back, edge: self.edge, foil: self.foil });
        let mut flying: Option<AnyElement> = None;
        let mut out_card = None;
        if phase != Phase::Home {
            let to = if phase == Phase::Out { middle } else { home };
            let stiff = if phase == Phase::Out { 150. } else { 190. };
            if look.read(cx).fresh {
                look.update(cx, |l, _| l.fresh = false);
                hold(key("x"), home.0, 0., window, cx);
                hold(key("y"), home.1, 0., window, cx);
                hold(key("s"), home.2, 0., window, cx);
                // It comes round as it comes up.
                hold(key("turn"), -150., 0., window, cx);
            }
            let x = spring(key("x"), to.0, stiff, 0.5, window, cx);
            let y = spring(key("y"), to.1, stiff, 0.5, window, cx);
            let scale = spring(key("s"), to.2, stiff, 0.002, window, cx);
            let (goal, from) = {
                let l = look.read(cx);
                (l.turn, l.from)
            };
            let turn = if let Some(g) = grip.filter(|_| !calm && phase == Phase::Out) {
                let at = from + g.by().0 / wide * 190.;
                hold(key("turn"), at, 0., window, cx);
                at
            } else {
                spring(key("turn"), goal, 95., 0.3, window, cx)
            };
            if phase == Phase::Back {
                if (x - to.0).abs() + (y - to.1).abs() < 1. && (scale - to.2).abs() < 0.01 {
                    look.update(cx, |l, cx| {
                        l.phase = Phase::Home;
                        cx.notify();
                    });
                    window.request_animation_frame();
                }
                flying = Some(
                    deferred(anchored().position(point(px(x), px(y))).child(shown.draw(wide * scale, high * scale, turn)))
                        .into_any_element(),
                );
            } else {
                out_card = Some((x, y, scale, turn));
            }
        }
        let pick: Rc<dyn Fn(&mut Window, &mut App)> = {
            let (look, dialog) = (look.clone(), dialog.clone());
            let on_open_change = self.on_open_change;
            Rc::new(move |window, cx| {
                look.update(cx, |l, cx| {
                    (l.phase, l.turn, l.fresh) = (Phase::Out, 0., !cx.reduce_motion());
                    cx.notify();
                });
                dialog.update(cx, |d, cx| d.open(window, cx));
                if let Some(on) = &on_open_change {
                    on(true, window, cx)
                }
            })
        };
        let turn_over: Rc<dyn Fn(f32, &mut App)> = {
            let look = look.clone();
            Rc::new(move |way, cx| {
                look.update(cx, |l, cx| {
                    l.turn = ((l.turn / 180.).round() + way) * 180.;
                    cx.notify();
                })
            })
        };
        let keys = pick.clone();
        let placed = div()
            .id(self.id.clone())
            .role(Role::Button)
            .aria_label(format!("Look at {}", self.name))
            .track_focus(&focus.tab_stop(true))
            .relative()
            .flex_none()
            .w(px(width_px))
            .h(px(width_px / self.ratio))
            .cursor_pointer()
            .on_prepaint(keep)
            .map(|d| {
                if phase == Phase::Home {
                    d.child(
                        div()
                            .size_full()
                            .rounded(card_corner(width_px))
                            .shadow(vec![crate::colour::shadow(0., 3., 10., 0., gpui::Hsla::from(gpui::rgb(0x140c14)).opacity(0.24), false)])
                            .child(shown.draw(width_px, width_px / self.ratio, 0.)),
                    )
                } else {
                    // The empty place it goes back to.
                    d.child(div().size_full().rounded(card_corner(width_px)).border_2().border_dashed().border_color(c.border))
                }
            })
            .when(ringed, |d| d.child(ring(&t, card_corner(width_px), px(2.))))
            .on_click(move |_, window, cx| pick(window, cx))
            .on_key_down(move |e, window, cx| {
                if !e.is_held && e.keystroke.key == "space" {
                    cx.stop_propagation();
                    keys(window, cx)
                }
            });
        let stage = out_card.map(|(x, y, scale, turn)| {
            let close = {
                let dialog = dialog.clone();
                move |window: &mut Window, cx: &mut App| dialog.update(cx, |d, cx| d.close(window, cx))
            };
            let (beside, put) = (close.clone(), close);
            let (arrows, button) = (turn_over.clone(), turn_over);
            let (start, end) = (look.clone(), look.clone());
            let (w, h) = (wide * scale, high * scale);
            let card = take(
                div()
                    .id(key("card"))
                    .role(Role::Image)
                    .aria_label(if side_at(turn) == 0 { "Its front" } else { "Its back" })
                    .absolute()
                    .left(px(x))
                    .top(px(y))
                    .cursor_grab()
                    .rounded(card_corner(w))
                    .shadow(vec![crate::colour::shadow(0., 18., 50., 10., gpui::black().opacity(0.3 * turn.to_radians().cos().abs()), false)])
                    .on_click(|_, _, cx| cx.stop_propagation())
                    .on_mouse_down(gpui::MouseButton::Left, move |_, _, cx| start.update(cx, |l, _| l.from = turn))
                    .child(shown.draw(w, h, turn)),
                &hand,
                0,
            );
            let panel = div()
                .id(key("panel"))
                .absolute()
                .left_0()
                .right_0()
                .top(px(top + high + 36.))
                .flex()
                .justify_center()
                .child(
                    div()
                        .flex()
                        .flex_col()
                        .items_center()
                        .gap(px(12.))
                        .p(px(12.))
                        .rounded(s.r_box)
                        .bg(c.popover)
                        .text_color(c.popover_foreground)
                        .border(s.bw_pop)
                        .border_color(c.edge)
                        .shadow(s.sh_pop.clone())
                        .occlude()
                        .children(self.note.clone().map(|n| div().px(px(8.)).max_w(px(360.)).text_size(m.fs_small).child(n)))
                        .child(
                            div()
                                .flex()
                                .gap(px(8.))
                                .child(Button::new(key("over"), self.turn_label.clone()).on_click(move |_, _, cx| button(1., cx)))
                                .child(
                                    Button::new(key("put"), self.put_label.clone())
                                        .variant(ButtonVariant::Outline)
                                        .on_click(move |_, window, cx| put(window, cx)),
                                ),
                        ),
                );
            div()
                .id(key("stage"))
                .relative()
                .w(view.width)
                .h(view.height)
                .bg(gpui::Hsla::from(gpui::rgb(0x14121e)).opacity(0.78))
                .on_click(move |_, window, cx| beside(window, cx))
                .on_key_down(move |e, _, cx| {
                    let way = match e.keystroke.key.as_str() {
                        "right" => 1.,
                        "left" => -1.,
                        _ => return,
                    };
                    cx.stop_propagation();
                    arrows(way, cx)
                })
                .child(card)
                .child(panel)
                .child(follow(&hand, move |_, g, _, cx| {
                    end.update(cx, |l, cx| {
                        if !g.moved {
                            // A tap turns it.
                            l.turn = ((l.turn / 180.).round() + 1.) * 180.;
                        } else if cx.reduce_motion() {
                            if g.by().0.abs() > 40. {
                                l.turn += g.by().0.signum() * 180.;
                            }
                        } else {
                            l.turn = settle(l.from + g.by().0 / wide * 190., g.speed.0 / wide * 190.);
                        }
                        cx.notify();
                    })
                }))
        });
        div()
            .relative()
            .flex_none()
            .child(placed)
            .children(flying)
            .child(Dialog::new(&dialog, self.name).full().children(stage))
    }
}

#[cfg(test)]
mod tests {
    use super::{settle, side_at};
    #[test]
    fn it_comes_to_rest_on_a_side() {
        assert_eq!((side_at(0.), side_at(180.), side_at(-180.), side_at(360.)), (0, 1, 1, 0));
        assert_eq!(settle(60., 0.), 0.);
        assert_eq!(settle(60., 900.), 180.);
        assert_eq!(settle(-100., 0.), -180.);
    }
}
