use super::loader_base::{Art, Move, Kind, Loader};
use gpui::ElementId;

/// A nut running along a thread.
pub struct LoaderNut;
impl LoaderNut {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Loader {
        Loader::of(id, &LOADER_NUT)
    }
}
static LOADER_NUT: Kind = Kind {
    frame: [-50., -50., 100., 100.],
    wide: false,
    seconds: 0.8,
    to_value: 0,
    tones: |c| [c.muted_foreground, c.primary, c.muted_foreground],
    paint,
};
fn paint(art: &mut Art, at: Option<f32>, _: Option<f32>) {
    let along = at.map_or(0., |at| -10.4 * at);
    art.clipped([-49., -11., 49., 11.], |art| {
        art.moved(&[Move::Shift(along, 0.)], |art| {
            for i in 0..11 {
                art.moved(&[Move::Shift(10.4 * i as f32, 0.)], |art| {
                    art.fill("M-51.75-9.18A1.6 1.6 0 0 1-50.17-11L-47-11A1.6 1.6 0 0 1-45.41-9.62L-42.85 9.18A1.6 1.6 0 0 1-44.43 11L-47.6 11A1.6 1.6 0 0 1-49.19 9.62Z", 0);
                });
            }
        });
    });
    let round = at.map_or(0., |at| 20. * at);
    art.clipped([-15., -25., 15., 25.], |art| {
        art.moved(&[Move::Shift(0., round)], |art| {
            for i in 0..4 {
                art.moved(&[Move::Shift(0., 20. * i as f32)], |art| {
                    art.fill("M-15-46.2A2 2 0 0 1-13-48.2L13-48.2A2 2 0 0 1 15-46.2L15-33.8A2 2 0 0 1 13-31.8L-13-31.8A2 2 0 0 1-15-33.8Z", 1);
                });
            }
        });
    });
}
