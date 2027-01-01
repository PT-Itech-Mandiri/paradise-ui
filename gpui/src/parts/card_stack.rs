use super::show_kit::{ShowCard, askew, bounds_of, card_corner, card_size, follow, hand_of, take};
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use crate::{ButtonVariant, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// How far to the side a card has to be, in widths, before it can go under the pile or come out on top of it.
const CLEAR: f32 = 1.12;
type Turn = Rc<dyn Fn(&usize, &mut Window, &mut App)>;

/// A pile of cards to leaf through. Pull the top one aside and let go: it goes round and under the pile. Going back, the last
/// one comes out from below. A press, a pull, the buttons and the arrow keys do the same. You keep which card is on top.
#[derive(IntoElement)]
pub struct CardStack {
    id: ElementId,
    label: SharedString,
    cards: Vec<ShowCard>,
    index: usize,
    ratio: f32,
    size: f32,
    on_change: Option<Turn>,
}
/// Where each card lies in the pile (`lies`, less is higher), and which are on their way round it.
#[derive(Default)]
struct Pile {
    at: Option<usize>,
    lies: Vec<usize>,
    away: Vec<bool>,
    /// To which side the next one goes out.
    side: f32,
}
/// The shortest way round to a card, forwards or back.
fn way_round(on: usize, to: usize, n: usize) -> isize {
    let ahead = (to + n - on % n) % n;
    if ahead * 2 > n { ahead as isize - n as isize } else { ahead as isize }
}
impl CardStack {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, cards: Vec<ShowCard>) -> Self {
        Self { id: id.into(), label: label.into(), cards, index: 0, ratio: 5. / 7., size: 248., on_change: None }
    }
    /// The card on top.
    pub fn index(mut self, index: usize) -> Self {
        self.index = index;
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
    pub fn on_change(mut self, then: impl Fn(&usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for CardStack {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let n = self.cards.len();
        let on = if n == 0 { 0 } else { self.index % n };
        let (at_box, keep) = bounds_of(self.id.clone(), window, cx);
        let room = if at_box.size.width > px(0.) { f32::from(at_box.size.width) } else { 640. };
        let size = card_size(self.size.min(room * 0.56).round(), self.ratio);
        let (w, h) = (f32::from(size.width), f32::from(size.height));
        let pile_id = ElementId::from((self.id.clone(), "pile"));
        let (focus, ringed) = focus_of(&pile_id, window, cx);
        let hand = hand_of(self.id.clone(), window, cx);
        let grip = hand.read(cx).grip;
        let taken = hand.read(cx).what;
        let pile = window.use_keyed_state((self.id.clone(), "cards"), cx, |_, _| Pile::default());
        let calm = cx.reduce_motion();
        pile.update(cx, |p, _| {
            if p.lies.len() != n {
                (p.at, p.side) = (Some(on), -1.);
                p.lies = (0..n).map(|i| (i + n - on) % n.max(1)).collect();
                p.away = vec![false; n];
            } else if p.at != Some(on) {
                let by = way_round(p.at.unwrap_or(on), on, n);
                p.at = Some(on);
                for i in 0..n {
                    let deep = (i + n - on) % n;
                    // The one that goes under the pile or comes out of it leaves to the side first.
                    let round = if by > 0 { deep >= n - by as usize } else { deep < (-by) as usize };
                    if round && !calm {
                        p.away[i] = true;
                    } else {
                        (p.lies[i], p.away[i]) = (deep, false);
                    }
                }
            }
        });
        let turn: Rc<dyn Fn(isize, f32, &mut Window, &mut App)> = {
            let (then, pile) = (self.on_change, pile.clone());
            Rc::new(move |by, side, window, cx| {
                if n < 2 {
                    return;
                }
                pile.update(cx, |p, _| p.side = side);
                if let Some(then) = &then {
                    then(&((on as isize + by).rem_euclid(n as isize) as usize), window, cx)
                }
            })
        };
        let mut order: Vec<usize> = (0..n).collect();
        order.sort_by_key(|i| std::cmp::Reverse(pile.read(cx).lies[*i]));
        let cards: Vec<_> = order
            .into_iter()
            .filter_map(|i| {
                let deep = (i + n - on) % n;
                // In a large pile the middle is never seen.
                if deep > 5 && deep + 6 < n {
                    return None;
                }
                let one = &self.cards[i];
                let key = |name: &'static str| ElementId::from((ElementId::from((self.id.clone(), name)), one.id.clone()));
                let (away, side) = {
                    let p = pile.read(cx);
                    (p.away[i], p.side)
                };
                let lie = |k: f32| if deep > 0 { k } else { 0. };
                let home = (lie(askew(&one.id, 0) * w * 0.018), lie(askew(&one.id, 1) * w * 0.016));
                let held = grip.filter(|g| g.moved && taken == i && !calm);
                let (x, y) = if let Some(g) = held {
                    let (x, y) = (g.by().0, g.by().1 * 0.7);
                    hold(key("x"), x, 0., window, cx);
                    hold(key("y"), y, 0., window, cx);
                    (x, y)
                } else {
                    let to = if away { (side * w * (CLEAR + 0.12), -w * 0.03) } else { home };
                    (spring(key("x"), to.0, if away { 230. } else { 210. }, 0.4, window, cx), spring(key("y"), to.1, 210., 0.4, window, cx))
                };
                // Out far enough, it goes to its new height and comes back.
                if away && x.abs() >= w * CLEAR {
                    pile.update(cx, |p, _| {
                        p.away[i] = false;
                        p.lies[i] = deep;
                    });
                    window.request_animation_frame();
                }
                let corner = card_corner(w);
                let card = div()
                    .absolute()
                    .left(px(x))
                    .top(px(y))
                    .w(px(w))
                    .h(px(h))
                    .rounded(corner)
                    .bg(c.card)
                    .shadow(vec![crate::colour::shadow(0., 2., 9., 0., gpui::rgba(0x140c1442).into(), false)])
                    .child((one.face)(size, corner))
                    .when(deep == 0, |d| d.cursor_grab());
                Some(if deep == 0 { take(card, &hand, i) } else { card })
            })
            .collect();
        let let_go = {
            let turn = turn.clone();
            move |_: usize, g: &super::show_kit::Grip, window: &mut Window, cx: &mut App| {
                if !g.moved {
                    return turn(1, -1., window, cx);
                }
                let far = g.by().0 + g.speed.0 * 0.16;
                if far.abs() > w * 0.4 {
                    turn(1, far.signum(), window, cx)
                }
            }
        };
        let name = self.cards.get(on).map(|c| c.name.clone());
        let words: SharedString =
            if n > 0 { format!("{} of {n}", on + 1).into() } else { "No cards".into() };
        let said: SharedString =
            format!("{}, card {words}, {}. Arrow keys go through the pile.", self.label, name.clone().unwrap_or_default()).into();
        let keys = turn.clone();
        let (back, next) = (turn.clone(), turn);
        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(px(12.))
            .w_full()
            .on_prepaint(keep)
            .child(
                div().w_full().flex().justify_center().overflow_hidden().py(px(24.)).child(
                    div()
                        .id(pile_id)
                        .role(Role::Group)
                        .aria_label(said)
                        .track_focus(&focus.tab_stop(true))
                        .relative()
                        .w(px(w))
                        .h(px(h))
                        .on_key_down(move |e, window, cx| {
                            let by = match e.keystroke.key.as_str() {
                                "right" | "pagedown" => 1,
                                "left" | "pageup" => -1,
                                _ => return,
                            };
                            cx.stop_propagation();
                            keys(by, -1., window, cx)
                        })
                        .children(cards)
                        .when(ringed, |d| d.child(ring(&t, card_corner(w), px(2.))))
                        .child(follow(&hand, let_go)),
                ),
            )
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(8.))
                    .child(
                        IconButton::new((self.id.clone(), "back"), Icon::ChevronLeft, "Card before")
                            .variant(ButtonVariant::Outline)
                            .disabled(n < 2)
                            .on_click(move |_, window, cx| back(-1, -1., window, cx)),
                    )
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .items_center()
                            .min_w(px(144.))
                            .text_size(m.fs_small)
                            .child(div().font_weight(FontWeight(t.shape.w_label)).children(name))
                            .child(div().text_color(c.muted_foreground).child(words)),
                    )
                    .child(
                        IconButton::new((self.id, "next"), Icon::ChevronRight, "Next card")
                            .variant(ButtonVariant::Outline)
                            .disabled(n < 2)
                            .on_click(move |_, window, cx| next(1, -1., window, cx)),
                    ),
            )
    }
}

#[cfg(test)]
mod tests {
    use super::way_round;
    #[test]
    fn the_short_way_round() {
        assert_eq!(way_round(0, 1, 8), 1);
        assert_eq!(way_round(0, 7, 8), -1);
        assert_eq!(way_round(7, 0, 8), 1);
    }
}
