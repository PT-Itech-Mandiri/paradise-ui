use super::loader_base::{Art, Ease, Move, keys, Kind, Loader};
use crate::draw::arc_points;
use gpui::ElementId;

/// A round pipe that fills and empties, or fills up to a value.
pub struct LoaderRing;
impl LoaderRing {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Loader {
        Loader::of(id, &LOADER_RING)
    }
}
static LOADER_RING: Kind = Kind {
    frame: [-50., -50., 100., 100.],
    wide: false,
    seconds: 2.2,
    to_value: 400,
    tones: |c| [c.muted_foreground, c.primary, c.muted_foreground],
    paint,
};
fn paint(art: &mut Art, at: Option<f32>, value: Option<f32>) {
    use Ease::{InOut, Linear};
    art.faded(0.28, |art| art.line(&arc_points((0., 0.), 39., 0., 360.), true, 15., false, 0));
    // How much of the ring is empty, and how far it is turned.
    let (empty, turn) = match (value, at) {
        (Some(far), _) => (1. - far, 0.),
        (None, Some(at)) => (
            keys(&[(0., 0.98, InOut), (50., 0., InOut), (58., 0., InOut), (100., 0.98, Linear)], at),
            keys(&[(0., 0., InOut), (58., 0., InOut), (100., 360., Linear)], at),
        ),
        (None, None) => (0.4, 0.),
    };
    if empty < 0.999 {
        art.moved(&[Move::Turn(turn)], |art| art.line(&arc_points((0., 0.), 39., 0., 360. * (1. - empty)), false, 15., true, 1));
    }
}
