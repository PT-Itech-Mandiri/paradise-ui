use super::loader_base::{Art, Move, Kind, Loader};
use crate::draw::arc_points;
use gpui::ElementId;

/// Flow going round a loop of pipe with four joints.
pub struct LoaderLoop;
impl LoaderLoop {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Loader {
        Loader::of(id, &LOADER_LOOP)
    }
}
static LOADER_LOOP: Kind = Kind {
    frame: [-50., -50., 100., 100.],
    wide: false,
    seconds: 1.4,
    to_value: 0,
    tones: |c| [c.muted_foreground, c.primary, c.muted_foreground],
    paint,
};
fn paint(art: &mut Art, at: Option<f32>, _: Option<f32>) {
    art.faded(0.28, |art| art.line(&arc_points((0., 0.), 35., 0., 360.), true, 15., false, 0));
    art.moved(&[Move::Turn(at.map_or(0., |at| at * 360.))], |art| {
        art.stroke("M35 0A35 35 0 0 1-10.82 33.29", 15., true, 1);
    });
    for i in 0..4 {
        art.moved(&[Move::Turn(45. + 90. * i as f32)], |art| {
            art.fill("M21.5-2A3 3 0 0 1 24.5-5L45.5-5A3 3 0 0 1 48.5-2L48.5 2A3 3 0 0 1 45.5 5L24.5 5A3 3 0 0 1 21.5 2Z", 0);
        });
    }
}
