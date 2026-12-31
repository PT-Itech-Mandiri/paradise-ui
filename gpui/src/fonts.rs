use gpui::{App, SharedString};
use std::borrow::Cow;

/// Names of the three kinds of letters. Set them in [`crate::Theme::fonts`] to use others.
#[derive(Clone, Debug, PartialEq)]
pub struct Fonts {
    pub text: SharedString,
    pub heading: SharedString,
    pub mono: SharedString,
}
impl Fonts {
    pub const JAKARTA: &str = "Plus Jakarta Sans";
    pub const ARCHIVO: &str = "Archivo";
    pub const GEIST_MONO: &str = "Geist Mono";
}
impl Default for Fonts {
    fn default() -> Self {
        Self {
            text: Self::JAKARTA.into(),
            heading: Self::JAKARTA.into(),
            mono: Self::GEIST_MONO.into(),
        }
    }
}

macro_rules! files {
    ($($name:literal),+ $(,)?) => {
        [$(include_bytes!(concat!("../assets/fonts/", $name, ".ttf")).as_slice()),+]
    };
}
/// Hands our font files to GPUI. Nothing has to be installed on the computer.
pub(crate) fn load(cx: &App) -> gpui::Result<()> {
    let all = files![
        "PlusJakartaSans-400",
        "PlusJakartaSans-500",
        "PlusJakartaSans-600",
        "PlusJakartaSans-700",
        "PlusJakartaSans-800",
        "Archivo-500",
        "Archivo-600",
        "Archivo-700",
        "Archivo-800",
        "GeistMono-400",
        "GeistMono-500",
        "GeistMono-700",
    ];
    cx.text_system().add_fonts(all.map(Cow::Borrowed).to_vec())
}
