use super::loader_base::{Art, Ease, Move, keys, Kind, Loader};
use gpui::ElementId;

/// The four petals of the kawung batik, turning and opening by twos.
pub struct LoaderKawung;
impl LoaderKawung {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Loader {
        Loader::of(id, &LOADER_KAWUNG)
    }
}
static LOADER_KAWUNG: Kind = Kind {
    frame: [-50., -50., 100., 100.],
    wide: false,
    seconds: 2.4,
    to_value: 0,
    tones: |c| [c.primary, c.chart_4, c.muted_foreground],
    paint,
};
const PETAL: &str = "M49 0A22 14.5 0 0 1 16 12.56A22 14.5 0 0 1 16-12.56A22 14.5 0 0 1 49 0ZM36.5 0A9.5 3.8 0 0 0 22.25-3.29A9.5 3.8 0 0 0 22.25 3.29A9.5 3.8 0 0 0 36.5 0Z";
fn paint(art: &mut Art, at: Option<f32>, _: Option<f32>) {
    use Ease::{InOut, Linear};
    let open = [(0., 1., InOut), (50., 0.56, InOut), (100., 1., Linear)];
    let turn = at.map_or(0., |at| keys(&[(0., 0., InOut), (50., 90., InOut), (100., 180., Linear)], at));
    art.moved(&[Move::Turn(turn)], |art| {
        for i in 0..4 {
            let size = at.map_or(1., |at| keys(&open, (at + 0.5 * (i % 2) as f32).fract()));
            let moves = [
                Move::Turn(45. + 90. * i as f32),
                Move::Shift(5., 0.),
                Move::Stretch(size, size),
                Move::Shift(-5., 0.),
            ];
            art.moved(&moves, |art| art.fill(PETAL, i % 2));
        }
    });
}
