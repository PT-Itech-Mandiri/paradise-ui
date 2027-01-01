use super::show_kit::{ShowCard, askew, bounds_of, card_corner, card_size};
use crate::Theme;
use crate::motion::{since, spring};
use crate::skin::focus_of;
use gpui::prelude::*;
use gpui::{App, ElementId, MouseButton, Role, SharedString, Window, div, px};
use gpui_base::ElementExt as _;
use std::rc::Rc;
use std::time::Duration;

type Choose = Rc<dyn Fn(&Option<SharedString>, &mut Window, &mut App)>;

/// A hand of cards. The one you point at rises and the others make room; a press chooses it. Arrow keys, Home and End go
/// through them, Enter or space chooses. You keep what is chosen.
#[derive(IntoElement)]
pub struct CardFan {
    id: ElementId,
    label: SharedString,
    cards: Vec<ShowCard>,
    chosen: Option<SharedString>,
    open: bool,
    ratio: f32,
    size: f32,
    on_change: Option<Choose>,
}
/// How far apart the cards of a hand lie. There is always room to part them, so that one is seen whole.
fn step(n: usize, room: f32, (w, h): (f32, f32)) -> f32 {
    if n < 2 {
        return 0.;
    }
    let free = room - h * 0.32 - w * 2.;
    (if n > 2 { (free / (n - 2) as f32).min(w * 0.6) } else { w * 0.6 }).max(8.)
}
/// The places of a hand, from the middle. The card at `up` stands out and the hand parts beside it.
fn fan(n: usize, room: f32, card: (f32, f32), up: Option<usize>, chosen: Option<usize>) -> Vec<(f32, f32, f32)> {
    let (w, h) = card;
    let step = step(n, room, card);
    let each = if n > 1 { (34. / (n - 1) as f32).min(6.5) } else { 0. };
    let round = if each > 0. { step / each.to_radians() } else { 0. };
    let part = if up.is_some_and(|u| u + 1 < n) { (w * 1.05 - step) / 2. } else { 0. };
    (0..n)
        .map(|i| {
            let s = i as f32 - (n - 1) as f32 / 2.;
            let y = round * (1. - (s * each).to_radians().cos());
            let x = s * step + up.map_or(0., |u| if i > u { part } else { -part });
            if Some(i) == up {
                (x, y - h * 0.17, 1.05)
            } else {
                (x, y - if Some(i) == chosen { h * 0.11 } else { 0. }, 1.)
            }
        })
        .collect()
}
/// Which card is under a hand at `x` from the middle. Asked of the hand at rest, so what is lifted never slips away.
fn under(n: usize, room: f32, card: (f32, f32), x: f32) -> Option<usize> {
    let step = step(n, room, card);
    let first = -((n.saturating_sub(1)) as f32 / 2.) * step - card.0 / 2.;
    if n == 0 || x < first - 14. || x > -first + 14. {
        return None;
    }
    Some((((x - first) / step.max(1.)).floor().max(0.) as usize).min(n - 1))
}
impl CardFan {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, cards: Vec<ShowCard>) -> Self {
        Self { id: id.into(), label: label.into(), cards, chosen: None, open: true, ratio: 5. / 7., size: 168., on_change: None }
    }
    /// The id of the chosen card.
    pub fn chosen(mut self, chosen: Option<SharedString>) -> Self {
        self.chosen = chosen;
        self
    }
    /// Spread out, or gathered in a pile.
    pub fn open(mut self, open: bool) -> Self {
        self.open = open;
        self
    }
    /// Width of a card for a height of 1.
    pub fn ratio(mut self, ratio: f32) -> Self {
        self.ratio = ratio;
        self
    }
    /// The widest a card gets, in pixels.
    pub fn size(mut self, size: f32) -> Self {
        self.size = size;
        self
    }
    /// Choosing the same card again lays it back.
    pub fn on_change(mut self, then: impl Fn(&Option<SharedString>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for CardFan {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (at_box, keep) = bounds_of(self.id.clone(), window, cx);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let up = window.use_keyed_state((self.id.clone(), "up"), cx, |_, _| None::<usize>);
        let room = if at_box.size.width > px(0.) { f32::from(at_box.size.width) } else { 640. };
        let size = card_size((self.size.min(room * 0.3)).round(), self.ratio);
        let card = (f32::from(size.width), f32::from(size.height));
        let n = self.cards.len();
        let chosen = self.chosen.as_ref().and_then(|c| self.cards.iter().position(|one| one.id == *c));
        // The keys begin at what is chosen.
        let lift = (*up.read(cx))
            .or_else(|| ringed.then(|| chosen.unwrap_or(0)))
            .filter(|u| self.open && *u < n);
        let places = fan(n, room, card, lift, chosen);
        let drop = fan(n, room, card, None, None).first().map_or(0., |p| p.1);
        let top = card.1 * 0.17 + card.1 * 0.03 + 6.;
        let high = (top + card.1 + drop.max(0.) + card.1 * 0.06 + 12.).ceil();
        // One after the other when the hand is dealt or gathered, all at once in between.
        let dealt = since((self.id.clone(), "deal"), self.open, Duration::from_millis(26 * n as u64), window, cx);
        let ids: Vec<(SharedString, bool)> = self.cards.iter().map(|c| (c.id.clone(), c.disabled)).collect();
        let take: Rc<dyn Fn(usize, &mut Window, &mut App)> = {
            let (then, now, open) = (self.on_change, self.chosen.clone(), self.open);
            Rc::new(move |i, window, cx| {
                let Some((id, off)) = ids.get(i) else { return };
                if *off || !open {
                    return;
                }
                if let Some(then) = &then {
                    then(&(now.as_ref() != Some(id)).then(|| id.clone()), window, cx)
                }
            })
        };
        let raise = {
            let up = up.clone();
            move |to: Option<usize>, cx: &mut App| {
                up.update(cx, |u, cx| {
                    if *u != to {
                        *u = to;
                        cx.notify();
                    }
                })
            }
        };
        let cards: Vec<_> = self
            .cards
            .iter()
            .enumerate()
            .map(|(i, one)| {
                let waiting = !cx.reduce_motion() && (dealt.as_millis() as u64) < 26 * i as u64;
                let spread = self.open != waiting;
                let (x, y, scale) = if spread {
                    places[i]
                } else {
                    (askew(&one.id, 0) * 3., (n - i) as f32 * -0.7, 1.)
                };
                let key = |name: &'static str| ElementId::from((ElementId::from((self.id.clone(), name)), one.id.clone()));
                let x = spring(key("x"), x, 340., 0.3, window, cx);
                let y = spring(key("y"), y, 340., 0.3, window, cx);
                let scale = spring(key("s"), scale, 340., 0.002, window, cx);
                let (w, h) = (card.0 * scale, card.1 * scale);
                let corner = card_corner(w);
                let marked = chosen == Some(i);
                div()
                    .id(key("card"))
                    .role(Role::ListBoxOption)
                    .aria_label(one.name.clone())
                    .aria_selected(marked)
                    .absolute()
                    .left(px(room / 2. + x - w / 2.))
                    .top(px(top + y - (h - card.1) / 2.))
                    .w(px(w))
                    .h(px(h))
                    .rounded(corner)
                    .bg(t.colours.card)
                    .shadow(vec![crate::colour::shadow(0., 2., 9., 0., gpui::rgba(0x140c144d).into(), false)])
                    .when(one.disabled, |d| d.opacity(0.55))
                    .child((one.face)(gpui::size(px(w), px(h)), corner))
                    .when(marked, |d| {
                        d.child(div().absolute().inset(px(-3.)).rounded(corner + px(3.)).border(px(3.)).border_color(t.colours.primary))
                    })
                    .when(ringed && lift == Some(i), |d| {
                        d.child(div().absolute().inset(px(-7.)).rounded(corner + px(7.)).border_2().border_color(t.colours.ring))
                    })
            })
            .collect();
        let pick = move |p: gpui::Point<gpui::Pixels>| {
            under(n, room, card, f32::from(p.x - at_box.left()) - room / 2.)
        };
        let (move_up, press_up, key_up, leave_up) = (raise.clone(), raise.clone(), raise.clone(), raise);
        let (press, keys) = (take.clone(), take);
        let open = self.open;
        // The lifted card lies between its neighbours, so the order of drawing stays the order of the hand.
        div()
            .id(self.id)
            .role(Role::ListBox)
            .aria_label(self.label)
            .track_focus(&focus.tab_stop(true))
            .relative()
            .w_full()
            .h(px(high))
            .cursor_pointer()
            .on_prepaint(keep)
            .on_hover(move |over, _, cx| {
                if !*over {
                    leave_up(None, cx)
                }
            })
            .on_mouse_move(move |e, _, cx| {
                if open {
                    move_up(pick(e.position), cx)
                }
            })
            .on_mouse_down(MouseButton::Left, move |e, _, cx| {
                if open {
                    press_up(pick(e.position), cx)
                }
            })
            .on_click(move |e, window, cx| {
                // A key that presses comes here as well, and has been heard already.
                if let gpui::ClickEvent::Mouse(click) = e
                    && let Some(i) = pick(click.up.position)
                {
                    press(i, window, cx)
                }
            })
            .on_key_down(move |e, window, cx| {
                if n == 0 {
                    return;
                }
                let now = lift.unwrap_or(chosen.unwrap_or(0));
                let to = match e.keystroke.key.as_str() {
                    "right" | "down" => now + 1,
                    "left" | "up" => now.saturating_sub(1),
                    "home" => 0,
                    "end" => n - 1,
                    "enter" | "space" => {
                        cx.stop_propagation();
                        return keys(now, window, cx);
                    }
                    _ => return,
                };
                cx.stop_propagation();
                key_up(Some(to.min(n - 1)), cx)
            })
            .children(cards)
    }
}

#[cfg(test)]
mod tests {
    use super::{fan, under};
    #[test]
    fn the_hand_parts_and_is_found() {
        let (card, room) = ((100., 140.), 640.);
        let rest = fan(5, room, card, None, None);
        assert!(rest[0].0 < rest[4].0 && rest[2].0 == 0.);
        let up = fan(5, room, card, Some(2), None);
        assert!(up[2].1 < rest[2].1 && up[3].0 > rest[3].0);
        assert_eq!(under(5, room, card, 0.), Some(2));
        assert_eq!(under(5, room, card, 900.), None);
    }
}
