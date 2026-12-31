use crate::Theme;
use crate::theme::follow;
use gpui::prelude::*;
use gpui::{AnyView, App, Context, Entity, FontWeight, Render, Task, Window, WindowHandle, WindowOptions, div};
use gpui_base::Root;

/// Under everything in a window: the colour of the page and our letters, which all that is inside takes over.
struct Ground {
    view: AnyView,
}
impl Render for Ground {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        div()
            .size_full()
            .bg(t.colours.background)
            .text_color(t.colours.foreground)
            .font_family(t.fonts.text.clone())
            .font_weight(FontWeight(400.))
            .text_size(t.metrics.fs_control)
            .line_height(t.metrics.fs_control * 1.5)
            .child(self.view.clone())
    }
}
/// Opens a window with your view on the ground of the look. Tab goes from one control to the next in it. Keep the task or
/// call `detach_and_log_err(cx)` on it: a task that is dropped opens nothing.
pub fn open<V: Render>(
    options: WindowOptions,
    cx: &mut App,
    view: impl FnOnce(&mut Window, &mut App) -> Entity<V> + 'static,
) -> Task<gpui::Result<WindowHandle<Root>>> {
    cx.open_window(options, |window, cx| root(view, window, cx))
}
/// The same for a window you open yourself.
pub fn root<V: Render>(
    view: impl FnOnce(&mut Window, &mut App) -> Entity<V>,
    window: &mut Window,
    cx: &mut App,
) -> Entity<Root> {
    follow(window);
    let view = view(window, cx).into();
    let ground = cx.new(|_| Ground { view });
    cx.new(|cx| Root::new(ground, window, cx))
}
