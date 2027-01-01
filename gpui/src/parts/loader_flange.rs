use super::loader_base::{Art, Move, Kind, Loader};
use gpui::ElementId;

/// A flange turning slowly while its bolts light up one after another.
pub struct LoaderFlange;
impl LoaderFlange {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Loader {
        Loader::of(id, &LOADER_FLANGE)
    }
}
static LOADER_FLANGE: Kind = Kind {
    frame: [-50., -50., 100., 100.],
    wide: false,
    seconds: 1.8,
    to_value: 0,
    tones: |c| [c.muted_foreground, c.primary, c.muted_foreground],
    paint,
};
/// How bright each bolt is at twelve even steps of a round.
const BRIGHT: [[f32; 13]; 6] = [
    [0.000, 0.167, 0.882, 1.000, 1.000, 1.000, 0.936, 0.620, 0.141, 0.011, 0.000, 0.000, 0.000],
    [0.000, 0.000, 0.000, 0.046, 0.651, 0.992, 1.000, 1.000, 0.977, 0.800, 0.278, 0.040, 0.000],
    [0.000, 0.000, 0.000, 0.000, 0.000, 0.004, 0.286, 0.938, 1.000, 1.000, 0.996, 0.903, 0.500],
    [0.500, 0.097, 0.004, 0.000, 0.000, 0.000, 0.000, 0.000, 0.092, 0.792, 0.999, 1.000, 1.000],
    [1.000, 0.960, 0.722, 0.200, 0.023, 0.000, 0.000, 0.000, 0.000, 0.000, 0.018, 0.460, 0.973],
    [0.973, 1.000, 1.000, 0.989, 0.859, 0.380, 0.064, 0.000, 0.000, 0.000, 0.000, 0.000, 0.000],
];
fn paint(art: &mut Art, at: Option<f32>, _: Option<f32>) {
    let turn = at.map_or(0., |at| at * 60.);
    art.moved(&[Move::Turn(turn)], |art| {
        art.fill("M47 0A47 47 0 0 1-23.5 40.7A47 47 0 0 1-23.5-40.7A47 47 0 0 1 47 0ZM13 0A13 13 0 0 0-6.5-11.26A13 13 0 0 0-6.5 11.26A13 13 0 0 0 13 0ZM39 0A9 9 0 0 0 25.5-7.79A9 9 0 0 0 25.5 7.79A9 9 0 0 0 39 0ZM24 25.98A9 9 0 0 0 10.5 18.19A9 9 0 0 0 10.5 33.77A9 9 0 0 0 24 25.98ZM-6 25.98A9 9 0 0 0-19.5 18.19A9 9 0 0 0-19.5 33.77A9 9 0 0 0-6 25.98ZM-21 0A9 9 0 0 0-34.5-7.79A9 9 0 0 0-34.5 7.79A9 9 0 0 0-21 0ZM-6-25.98A9 9 0 0 0-19.5-33.77A9 9 0 0 0-19.5-18.19A9 9 0 0 0-6-25.98ZM24-25.98A9 9 0 0 0 10.5-33.77A9 9 0 0 0 10.5-18.19A9 9 0 0 0 24-25.98Z", 0);
        for (i, bright) in BRIGHT.iter().enumerate() {
            let lit = match at {
                Some(at) => {
                    let place = at * 12.;
                    let low = (place as usize).min(11);
                    bright[low] + (bright[low + 1] - bright[low]) * (place - low as f32)
                }
                // Standing still, every other bolt is lit.
                None => (1 - i % 2) as f32,
            };
            let centre = crate::draw::around((0., 0.), 30., 90. + i as f32 * 60.);
            let (x, y) = centre;
            let (left, right) = (x - 9.4, x + 9.4);
            art.faded(lit, |art| {
                art.fill(&format!("M{right} {y}A9.4 9.4 0 0 1 {left} {y}A9.4 9.4 0 0 1 {right} {y}Z"), 1);
            });
        }
    });
}
