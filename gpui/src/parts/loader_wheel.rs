use super::loader_base::{Art, Ease, Move, keys, Kind, Loader};
use gpui::ElementId;

/// A handwheel given two good turns.
pub struct LoaderWheel;
impl LoaderWheel {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Loader {
        Loader::of(id, &LOADER_WHEEL)
    }
}
static LOADER_WHEEL: Kind = Kind {
    frame: [-50., -50., 100., 100.],
    wide: false,
    seconds: 1.8,
    to_value: 0,
    tones: |c| [c.info, c.primary, c.muted_foreground],
    paint,
};
const WHEEL: &str = "M46 0A46 46 0 0 1-23 39.84A46 46 0 0 1-23-39.84A46 46 0 0 1 46 0ZM5.4 0A5.4 5.4 0 0 0-2.7-4.68A5.4 5.4 0 0 0-2.7 4.68A5.4 5.4 0 0 0 5.4 0ZM4.4-15.92A4 4 0 0 0 6.53-12.38A14 14 0 0 1 9.76-10.04A4 4 0 0 0 13.78-9.1L27.02-13.41A4 4 0 0 0 29.11-19.43A35 35 0 0 0 9.48-33.69A4 4 0 0 0 4.4-29.84ZM16.5-.73A4 4 0 0 0 13.79 2.39A14 14 0 0 1 12.56 6.18A4 4 0 0 0 12.92 10.29L21.1 21.55A4 4 0 0 0 27.48 21.68A35 35 0 0 0 34.97-1.39A4 4 0 0 0 29.74-5.04ZM5.8 15.47A4 4 0 0 0 1.99 13.86A14 14 0 0 1-1.99 13.86A4 4 0 0 0-5.8 15.47L-13.98 26.73A4 4 0 0 0-12.13 32.83A35 35 0 0 0 12.13 32.83A4 4 0 0 0 13.98 26.73ZM-12.92 10.29A4 4 0 0 0-12.56 6.18A14 14 0 0 1-13.79 2.39A4 4 0 0 0-16.5-.73L-29.74-5.04A4 4 0 0 0-34.97-1.39A35 35 0 0 0-27.48 21.68A4 4 0 0 0-21.1 21.55ZM-13.78-9.1A4 4 0 0 0-9.76-10.04A14 14 0 0 1-6.53-12.38A4 4 0 0 0-4.4-15.92L-4.4-29.84A4 4 0 0 0-9.48-33.69A35 35 0 0 0-29.11-19.43A4 4 0 0 0-27.02-13.41Z";
fn paint(art: &mut Art, at: Option<f32>, _: Option<f32>) {
    use Ease::{InOut, Linear};
    let turn = at.map_or(0., |at| keys(&[(0., 0., InOut), (46., 144., InOut), (50., 144., InOut), (96., 288., Linear), (100., 288., Linear)], at));
    art.moved(&[Move::Turn(turn)], |art| art.fill(WHEEL, 0));
}
