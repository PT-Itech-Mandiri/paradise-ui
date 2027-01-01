//! How a view of one part is handed to the pictures and to the window of the gallery.
use gpui::prelude::*;
use gpui::{AnyElement, AnyView, App, Context, Render, Window, div};

type Make = Box<dyn Fn(&mut Window, &mut App) -> AnyView>;
/// One part in a view of its own: its name, the size of its picture, and what makes it.
pub struct Demo {
    pub name: &'static str,
    // The window of the gallery gives a part what room it has.
    #[allow(dead_code)]
    pub size: (f32, f32),
    pub make: Make,
}
impl Demo {
    pub fn new<V: Render>(
        name: &'static str,
        size: (f32, f32),
        make: impl Fn(&mut Window, &mut Context<V>) -> V + 'static,
    ) -> Self {
        Self { name, size, make: Box::new(move |window, cx| cx.new(|cx| make(window, cx)).into()) }
    }
    /// A part with nothing to remember.
    pub fn still(name: &'static str, size: (f32, f32), draw: fn() -> AnyElement) -> Self {
        Self::new(name, size, move |_, _| Still(draw))
    }
}
struct Still(fn() -> AnyElement);
impl Render for Still {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().child((self.0)())
    }
}
