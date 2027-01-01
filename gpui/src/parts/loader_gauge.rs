use super::loader_base::{Art, Ease, Move, keys, Kind, Loader};
use gpui::ElementId;

/// A needle coming up to its mark, or pointing at a value.
pub struct LoaderGauge;
impl LoaderGauge {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Loader {
        Loader::of(id, &LOADER_GAUGE)
    }
}
static LOADER_GAUGE: Kind = Kind {
    frame: [-50., -50., 100., 100.],
    wide: false,
    seconds: 2.4,
    to_value: 500,
    tones: |c| [c.muted_foreground, c.primary, c.muted_foreground],
    paint,
};
fn paint(art: &mut Art, at: Option<f32>, value: Option<f32>) {
    use Ease::{InOut, Linear};
    art.stroke("M-28.28 32.28A40 40 0 0 1 0-36A40 40 0 0 1 28.28 32.28", 11., true, 0);
    let angle = match (value, at) {
        (Some(far), _) => -135. + 270. * far,
        (None, Some(at)) => keys(
            &[(0., -110., InOut), (32., 5., InOut), (42., 5., InOut), (70., 72., Linear), (95., 72., Linear), (95.1, -110., Linear), (100., -110., Linear)],
            at,
        ),
        (None, None) => 45.,
    };
    let seen = match (value, at) {
        (None, Some(at)) => keys(&[(0., 1., Linear), (87., 1., InOut), (94., 0., Linear), (95.5, 0., InOut), (100., 1., Linear)], at),
        _ => 1.,
    };
    art.faded(seen, |art| {
        art.moved(&[Move::Shift(0., 4.), Move::Turn(angle), Move::Shift(0., -4.)], |art| {
            art.fill("M-5.74 6.79A5 5 0 0 1-7 2.59L-2.05-27.49A1.8 1.8 0 0 1-.27-29L.27-29A1.8 1.8 0 0 1 2.05-27.49L7 2.59A5 5 0 0 1 5.74 6.79L5.14 7.45A7 7 0 0 1-5.14 7.45Z", 1);
        });
    });
    art.fill("M8.6 4A8.6 8.6 0 0 1-4.3 11.45A8.6 8.6 0 0 1-4.3-3.45A8.6 8.6 0 0 1 8.6 4Z", 1);
}
