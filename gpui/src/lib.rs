//! Paradise UI for GPUI, the framework of the Zed editor: matte controls you can feel, in eight styles, light and dark.
//!
//! ```ignore
//! use gpui::*;
//! use paradise_gpui::{self as ui, Button, Look};
//!
//! struct Hello;
//! impl Render for Hello {
//!     fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
//!         div().p_8().child(Button::new("send", "Send order").on_click(|_, _, _| println!("sent")))
//!     }
//! }
//! fn main() {
//!     gpui_platform::application().run(|cx| {
//!         ui::init(Look::default(), cx).expect("the fonts of Paradise UI");
//!         ui::open(WindowOptions::default(), cx, |_, cx| cx.new(|_| Hello)).detach_and_log_err(cx);
//!     });
//! }
//! ```
//!
//! How a control behaves, from the keyboard to the screen reader, comes from `gpui-base` (Apache-2.0), the way the web
//! version stands on Base UI. How it looks is ours.

// A part takes what it is told in callbacks, and those are long to write out.
#![allow(clippy::type_complexity, clippy::too_many_arguments)]

mod colour;
mod date;
mod draw;
mod feel;
mod float;
mod fonts;
mod ground;
mod icon;
mod motion;
mod parts;
mod skin;
pub mod theme;
#[rustfmt::skip]
mod tokens;

pub use colour::mix;
pub use date::{Date, days_in};
pub use fonts::Fonts;
pub use gpui_base::input::{InputEvent, InputState, TextareaState};
pub use ground::{open, root};
pub use icon::Icon;
pub use parts::*;
pub use theme::{Look, Mode, Theme};
pub use tokens::{AccentId, Colours, Curve, DensityId, Metrics, Shape, StyleId, text};

/// Call this once, before the first window: it loads the fonts and sets the look.
pub fn init(look: Look, cx: &mut gpui::App) -> gpui::Result<()> {
    theme::init(look, cx)?;
    float::init(cx);
    Ok(())
}
