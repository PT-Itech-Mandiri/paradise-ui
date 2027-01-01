use super::loader_base::{Art, Ease, Move, keys, Kind, Loader};
use gpui::ElementId;

/// A straight pipe that becomes an elbow, a tee and a valve.
pub struct LoaderFitting;
impl LoaderFitting {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Loader {
        Loader::of(id, &LOADER_FITTING)
    }
}
static LOADER_FITTING: Kind = Kind {
    frame: [-53., -53., 106., 106.],
    wide: false,
    seconds: 3.0,
    to_value: 0,
    tones: |c| [c.primary, c.primary, c.primary],
    paint,
};
const PIPE: &str = "M-10-.1A9.9 9.9 0 0 1-.1-10L30.1-10A9.9 9.9 0 0 1 40-.1L40 .1A9.9 9.9 0 0 1 30.1 10L-.1 10A9.9 9.9 0 0 1-10 .1Z";
const FLANGE: &str = "M35-15A4 4 0 0 1 39-19L43-19A4 4 0 0 1 47-15L47 15A4 4 0 0 1 43 19L39 19A4 4 0 0 1 35 15Z";
const STEM: &str = "M-4.4-55A1 1 0 0 1-3.4-56L3.4-56A1 1 0 0 1 4.4-55L4.4-35A1 1 0 0 1 3.4-34L-3.4-34A1 1 0 0 1-4.4-35Z";
const HANDLE: &str = "M-28-59.6A5.4 5.4 0 0 1-22.6-65L22.6-65A5.4 5.4 0 0 1 28-59.6L28-59.4A5.4 5.4 0 0 1 22.6-54L-22.6-54A5.4 5.4 0 0 1-28-59.4Z";
fn paint(art: &mut Art, at: Option<f32>, _: Option<f32>) {
    use Ease::{InOut, Linear, Out};
    // Each part of the round: where it begins, and where the move ends.
    let go = |from: f32, to: f32, a: f32, b: f32, ease: Ease| {
        at.map_or(b, |at| {
            keys(&[(0., a, Linear), (from, a, ease), (to, b, Linear), (95., b, Linear), (95.1, a, Linear), (100., a, Linear)], at)
        })
    };
    let turn = go(8., 22., 0., -90., InOut);
    let grow = go(41., 50., 0.5, 1., InOut);
    let slide = go(36., 48., -48., 0., InOut);
    let handle = go(58., 72., 0.4, 1., Out);
    let lid = go(50., 52., 0., 1., Linear);
    let drop = go(58., 70., 18., 0., Out);
    let down = go(8., 22., 0., 17., InOut);
    let seen = at.map_or(1., |at| {
        keys(&[(0., 1., Linear), (87., 1., InOut), (94., 0., Linear), (95.5, 0., InOut), (100., 1., Linear)], at)
    });
    // Standing still it is the drawing before anything moved.
    let (turn, down) = if at.is_some() { (turn, down) } else { (0., 0.) };
    art.moved(&[Move::Shift(0., down)], |art| {
        art.faded(seen, |art| {
            art.moved(&[Move::Turn(180.)], |art| {
                art.fill(PIPE, 0);
                art.fill(FLANGE, 0);
            });
            art.moved(&[Move::Turn(turn)], |art| {
                art.fill(PIPE, 0);
                art.fill(FLANGE, 0);
            });
            art.clipped([-10., -30., 60., 30.], |art| {
                art.moved(&[Move::Shift(slide, 0.)], |art| {
                    art.fill(PIPE, 0);
                    let grown = [Move::Shift(41., 0.), Move::Stretch(1., grow), Move::Shift(-41., 0.)];
                    art.moved(&grown, |art| art.fill(FLANGE, 0));
                });
            });
            art.moved(&[Move::Shift(0., drop)], |art| {
                art.faded(lid, |art| {
                    art.fill(STEM, 0);
                    let wide = [Move::Shift(0., -60.), Move::Stretch(handle, 1.), Move::Shift(0., 60.)];
                    art.moved(&wide, |art| art.fill(HANDLE, 0));
                });
            });
        });
    });
}
