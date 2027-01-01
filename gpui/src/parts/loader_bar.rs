use super::loader_base::{Art, Ease, keys, Kind, Loader};
use gpui::ElementId;

/// A length of pipe with flow in it, or one that fills up to a value.
pub struct LoaderBar;
impl LoaderBar {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Loader {
        Loader::of(id, &LOADER_BAR)
    }
}
static LOADER_BAR: Kind = Kind {
    frame: [-50., -11., 100., 22.],
    wide: true,
    seconds: 1.6,
    to_value: 400,
    tones: |c| [c.muted_foreground, c.primary, c.muted_foreground],
    paint,
};
fn paint(art: &mut Art, at: Option<f32>, value: Option<f32>) {
    art.fill("M-50-9A2 2 0 0 1-48-11L-46-11A2 2 0 0 1-44-9L-44 9A2 2 0 0 1-46 11L-48 11A2 2 0 0 1-50 9Z", 0);
    art.fill("M44-9A2 2 0 0 1 46-11L48-11A2 2 0 0 1 50-9L50 9A2 2 0 0 1 48 11L46 11A2 2 0 0 1 44 9Z", 0);
    art.faded(0.28, |art| art.fill("M-41-5A2 2 0 0 1-39-7L39-7A2 2 0 0 1 41-5L41 5A2 2 0 0 1 39 7L-39 7A2 2 0 0 1-41 5Z", 0));
    let shift = match (value, at) {
        (Some(far), _) => -82. + 82. * far,
        (None, Some(at)) => keys(&[(0., -82., Ease::InOut), (100., 82., Ease::Linear)], at),
        (None, None) => -30.,
    };
    let (left, right) = ((-41. + shift).max(-41.), (41. + shift).min(41.));
    if right - left > 0.5 {
        art.fill(&format!("M{left} -7L{right} -7L{right} 7L{left} 7Z"), 1);
    }
}
