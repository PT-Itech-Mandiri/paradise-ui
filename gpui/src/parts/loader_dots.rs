use super::loader_base::{Art, Ease, Move, keys, Kind, Loader};
use gpui::ElementId;

/// Three pipe ends that hop in turn.
pub struct LoaderDots;
impl LoaderDots {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Loader {
        Loader::of(id, &LOADER_DOTS)
    }
}
static LOADER_DOTS: Kind = Kind {
    frame: [-50., -50., 100., 100.],
    wide: false,
    seconds: 1.2,
    to_value: 0,
    tones: |c| [c.primary, c.chart_4, c.success],
    paint,
};
fn paint(art: &mut Art, at: Option<f32>, _: Option<f32>) {
    let ends = [
        ("M-18 8A15 15 0 0 1-40.5 20.99A15 15 0 0 1-40.5-4.99A15 15 0 0 1-18 8ZM-27 8A6 6 0 0 0-36 2.8A6 6 0 0 0-36 13.2A6 6 0 0 0-27 8Z", 0.42),
        ("M15 8A15 15 0 0 1-7.5 20.99A15 15 0 0 1-7.5-4.99A15 15 0 0 1 15 8ZM6 8A6 6 0 0 0-3 2.8A6 6 0 0 0-3 13.2A6 6 0 0 0 6 8Z", 0.28),
        ("M48 8A15 15 0 0 1 25.5 20.99A15 15 0 0 1 25.5-4.99A15 15 0 0 1 48 8ZM39 8A6 6 0 0 0 30 2.8A6 6 0 0 0 30 13.2A6 6 0 0 0 39 8Z", 0.14),
    ];
    let hop = [(0., 0., Ease::Out), (22., -24., Ease::In), (46., 0., Ease::Linear), (100., 0., Ease::Linear)];
    for (tone, (d, early)) in ends.into_iter().enumerate() {
        let up = at.map_or(0., |at| keys(&hop, (at + early).fract()));
        art.moved(&[Move::Shift(0., up)], |art| art.fill(d, tone));
    }
}
