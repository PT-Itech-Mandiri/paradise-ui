use super::show_kit::{Grip, ShowCard, bounds_of, card_corner, card_size, follow, hand_of, take};
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use crate::{Button, ButtonVariant, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// Which side a card was thrown to.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum DeckSide {
    Left,
    Right,
}
type Decide = Rc<dyn Fn(&(SharedString, DeckSide), &mut Window, &mut App)>;
type Done = Rc<dyn Fn(&[(SharedString, DeckSide)]) -> AnyElement>;

/// A deck one decides on, card by card: throw it to the right to keep it, to the left to let it go. Every choice can be taken
/// back. The buttons and the arrow keys do the same, Backspace undoes.
#[derive(IntoElement)]
pub struct SwipeDeck {
    id: ElementId,
    label: SharedString,
    cards: Vec<ShowCard>,
    left: SharedString,
    right: SharedString,
    ratio: f32,
    size: f32,
    on_decide: Option<Decide>,
    on_undo: Option<Decide>,
    done: Option<Done>,
}
/// Which side a card goes to that is let go here, or nothing when it comes back. Speed counts as much as way.
fn thrown(x: f32, speed: f32, w: f32) -> Option<DeckSide> {
    let far = x + speed * 0.18;
    // Thrown back towards the middle it stays, however far out it was.
    if far.abs() < w * 0.42 || (x != 0. && far.signum() != x.signum()) {
        return None;
    }
    Some(if far > 0. { DeckSide::Right } else { DeckSide::Left })
}
impl SwipeDeck {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, cards: Vec<ShowCard>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            cards,
            left: "Pass".into(),
            right: "Keep".into(),
            ratio: 5. / 7.,
            size: 248.,
            on_decide: None,
            on_undo: None,
            done: None,
        }
    }
    /// What it means to throw a card to either side.
    pub fn sides(mut self, left: impl Into<SharedString>, right: impl Into<SharedString>) -> Self {
        (self.left, self.right) = (left.into(), right.into());
        self
    }
    pub fn ratio(mut self, ratio: f32) -> Self {
        self.ratio = ratio;
        self
    }
    pub fn size(mut self, size: f32) -> Self {
        self.size = size;
        self
    }
    pub fn on_decide(mut self, then: impl Fn(&(SharedString, DeckSide), &mut Window, &mut App) + 'static) -> Self {
        self.on_decide = Some(Rc::new(then));
        self
    }
    pub fn on_undo(mut self, then: impl Fn(&(SharedString, DeckSide), &mut Window, &mut App) + 'static) -> Self {
        self.on_undo = Some(Rc::new(then));
        self
    }
    /// What is there when all are decided.
    pub fn done<E: IntoElement>(mut self, done: impl Fn(&[(SharedString, DeckSide)]) -> E + 'static) -> Self {
        self.done = Some(Rc::new(move |all| done(all).into_any_element()));
        self
    }
}
#[derive(Default)]
struct Choices {
    all: Vec<(SharedString, DeckSide)>,
    /// The one just taken back, until the next is decided.
    back: Option<SharedString>,
}
impl RenderOnce for SwipeDeck {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let (at_box, keep) = bounds_of(self.id.clone(), window, cx);
        let room = if at_box.size.width > px(0.) { f32::from(at_box.size.width) } else { 640. };
        let size = card_size(self.size.min(room * 0.66).round(), self.ratio);
        let (w, h) = (f32::from(size.width), f32::from(size.height));
        let deck_id = ElementId::from((self.id.clone(), "deck"));
        let (focus, ringed) = focus_of(&deck_id, window, cx);
        let hand = hand_of(self.id.clone(), window, cx);
        let grip = hand.read(cx).grip.filter(|g| g.moved);
        let choices = window.use_keyed_state((self.id.clone(), "choices"), cx, |_, _| Choices::default());
        let (at, sides) = {
            let c = choices.read(cx);
            (c.all.len(), c.all.iter().map(|one| one.1).collect::<Vec<_>>())
        };
        let n = self.cards.len();
        let top = self.cards.get(at).cloned();
        let decide: Rc<dyn Fn(DeckSide, &mut Window, &mut App)> = {
            let (choices, then) = (choices.clone(), self.on_decide);
            let id = top.as_ref().map(|c| c.id.clone());
            Rc::new(move |side, window, cx| {
                let Some(id) = &id else { return };
                let choice = (id.clone(), side);
                choices.update(cx, |c, cx| {
                    c.all.push(choice.clone());
                    c.back = None;
                    cx.notify();
                });
                if let Some(then) = &then {
                    then(&choice, window, cx)
                }
            })
        };
        let undo: Rc<dyn Fn(&mut Window, &mut App)> = {
            let (choices, then) = (choices.clone(), self.on_undo);
            let name = at.checked_sub(1).and_then(|i| self.cards.get(i)).map(|c| c.name.clone());
            Rc::new(move |window, cx| {
                let last = choices.update(cx, |c, cx| {
                    let last = c.all.pop();
                    if last.is_some() {
                        c.back = name.clone();
                        cx.notify();
                    }
                    last
                });
                if let (Some(last), Some(then)) = (last, &then) {
                    then(&last, window, cx)
                }
            })
        };
        let calm = cx.reduce_motion();
        // Two that were thrown are kept in the air, three lie ready. The deepest is drawn first.
        let cards: Vec<_> = (at.saturating_sub(3)..(at + 4).min(n))
            .rev()
            .map(|i| {
                let one = &self.cards[i];
                let deep = i as f32 - at as f32;
                let key = |name: &'static str| ElementId::from((ElementId::from((self.id.clone(), name)), one.id.clone()));
                let side = sides.get(i).copied();
                let (x, y, scale, there) = match side {
                    Some(side) => {
                        let way = if side == DeckSide::Left { -1. } else { 1. };
                        (way * w * 2.1, w * 0.24, 1., 1.)
                    }
                    None => (0., deep * 7., 1. - deep * 0.035, if deep > 2. { 0. } else { 1. }),
                };
                let held = grip.filter(|_| deep == 0. && !calm);
                let (x, y) = if let Some(g) = held {
                    let (x, y) = (g.by().0, g.by().1 * 0.6);
                    hold(key("x"), x, 0., window, cx);
                    hold(key("y"), y, 0., window, cx);
                    (x, y)
                } else {
                    let stiff = if side.is_some() { 110. } else { 240. };
                    (spring(key("x"), x, stiff, 0.5, window, cx), spring(key("y"), y, stiff, 0.5, window, cx))
                };
                let scale = spring(key("s"), scale, 240., 0.002, window, cx);
                let there: f32 = spring(key("there"), there, 240., 0.005, window, cx);
                // It stays whole as long as it is over the others, and is gone before it stops.
                let see = (1. - (x.abs() / w - 1.3) / 0.6).min(there).clamp(0., 1.);
                let (cw, ch) = (w * scale, h * scale);
                let corner = card_corner(cw);
                // The word is printed on the card as it goes.
                let part = x / (w * 0.36);
                let word = |words: &SharedString, on: f32, ground, ink| {
                    div()
                        .absolute()
                        .top(px(ch * 0.07))
                        .px(px(10.))
                        .py(px(2.))
                        .rounded(s.r_tag)
                        .bg(ground)
                        .text_color(ink)
                        .text_size(px(18.))
                        .font_weight(FontWeight::EXTRA_BOLD)
                        .opacity(on.clamp(0., 1.))
                        .child(words.clone())
                };
                let card = div()
                    .absolute()
                    .left(px(x + (w - cw) / 2.))
                    .top(px(y + (h - ch) / 2.))
                    .w(px(cw))
                    .h(px(ch))
                    .rounded(corner)
                    .bg(c.card)
                    .opacity(see)
                    .shadow(vec![crate::colour::shadow(0., 2., 10., 0., gpui::rgba(0x140c1447).into(), false)])
                    .child((one.face)(gpui::size(px(cw), px(ch)), corner))
                    .when(part > 0.02, |d| d.child(word(&self.right, part, c.primary, c.primary_foreground).left(px(cw * 0.07))))
                    .when(part < -0.02, |d| d.child(word(&self.left, -part, c.foreground, c.background).right(px(cw * 0.07))))
                    .when(deep == 0., |d| d.cursor_grab());
                if deep == 0. { take(card, &hand, i) } else { card }
            })
            .collect();
        let let_go = {
            let decide = decide.clone();
            move |_: usize, g: &Grip, window: &mut Window, cx: &mut App| {
                if !g.moved {
                    return;
                }
                if let Some(side) = thrown(g.by().0, g.speed.0, w) {
                    decide(side, window, cx)
                }
            }
        };
        let all = choices.read(cx).all.clone();
        let last = all.last().and_then(|(id, side)| {
            let name = self.cards.iter().find(|c| c.id == *id)?.name.clone();
            Some((name, *side))
        });
        let label: SharedString = match &top {
            Some(top) => {
                format!("{}, {} of {n}. Left arrow: {}. Right arrow: {}.", top.name, at + 1, self.left, self.right).into()
            }
            None => "All decided".into(),
        };
        let end = top.is_none().then(|| match &self.done {
            Some(done) => done(&all),
            None => "All decided".into_any_element(),
        });
        let mut status = match (&choices.read(cx).back, last) {
            (Some(back), _) => format!("{back} is back. "),
            (None, Some((name, side))) => {
                format!("{name}: {}. ", if side == DeckSide::Left { &self.left } else { &self.right })
            }
            _ => String::new(),
        };
        status += &if top.is_some() { format!("{} of {n}", at + 1) } else { "All decided".into() };
        let (keys, no, yes) = (decide.clone(), decide.clone(), decide);
        let (key_undo, undo_press) = (undo.clone(), undo);
        div()
            .id(self.id.clone())
            .role(Role::Group)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .items_center()
            .gap(px(12.))
            .w_full()
            .on_prepaint(keep)
            .child(
                div().w_full().flex().justify_center().overflow_hidden().py(px(28.)).child(
                    div()
                        .id(deck_id)
                        .role(Role::Group)
                        .aria_label(label)
                        .track_focus(&focus.tab_stop(true))
                        .relative()
                        .w(px(w))
                        .h(px(h))
                        .on_key_down(move |e, window, cx| {
                            match e.keystroke.key.as_str() {
                                "left" => keys(DeckSide::Left, window, cx),
                                "right" => keys(DeckSide::Right, window, cx),
                                "backspace" => key_undo(window, cx),
                                _ => return,
                            }
                            cx.stop_propagation();
                        })
                        .children(end.map(|end| {
                            div()
                                .absolute()
                                .inset_0()
                                .flex()
                                .items_center()
                                .justify_center()
                                .p(px(20.))
                                .rounded(card_corner(w))
                                .border_2()
                                .border_dashed()
                                .border_color(c.border)
                                .text_color(c.muted_foreground)
                                .child(end)
                        }))
                        .children(cards)
                        .when(ringed, |d| d.child(ring(&t, card_corner(w), px(2.))))
                        .child(follow(&hand, let_go)),
                ),
            )
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(10.))
                    .child(
                        Button::new((self.id.clone(), "left"), self.left)
                            .variant(ButtonVariant::Outline)
                            .icon(Icon::X)
                            .disabled(top.is_none())
                            .on_click(move |_, window, cx| no(DeckSide::Left, window, cx)),
                    )
                    .child(
                        IconButton::new((self.id.clone(), "undo"), Icon::ArrowBackUp, "Take the last one back")
                            .variant(ButtonVariant::Ghost)
                            .disabled(at == 0)
                            .on_click(move |_, window, cx| undo_press(window, cx)),
                    )
                    .child(
                        Button::new((self.id, "right"), self.right)
                            .icon(Icon::Check)
                            .disabled(top.is_none())
                            .on_click(move |_, window, cx| yes(DeckSide::Right, window, cx)),
                    ),
            )
            .child(div().text_size(m.fs_small).text_color(c.muted_foreground).child(status))
    }
}

#[cfg(test)]
mod tests {
    use super::{DeckSide, thrown};
    #[test]
    fn speed_counts_and_back_stays() {
        assert_eq!(thrown(10., 600., 200.), Some(DeckSide::Right));
        assert_eq!(thrown(-100., 0., 200.), Some(DeckSide::Left));
        assert_eq!(thrown(60., -1000., 200.), None);
        assert_eq!(thrown(30., 0., 200.), None);
    }
}
