use crate::Theme;
use crate::parts::Shelf;
use crate::theme::follow;
use gpui::prelude::*;
use gpui::{
    AnyElement, AnyView, App, Context, CursorStyle, Decorations, Entity, FontWeight, MouseButton, Pixels, Render, ResizeEdge, Task,
    Window, WindowHandle, WindowOptions, div, px,
};
use gpui_base::Root;

/// Under everything in a window: the colour of the page and our letters, which all that is inside takes over.
struct Ground {
    view: AnyView,
    shelf: Entity<Shelf>,
}
impl Render for Ground {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        div()
            .relative()
            .size_full()
            .bg(t.colours.background)
            .text_color(t.colours.foreground)
            .font_family(t.fonts.text.clone())
            .font_weight(FontWeight(400.))
            .text_size(t.metrics.fs_control)
            .line_height(t.metrics.fs_control * 1.5)
            .child(self.view.clone())
            .child(self.shelf.clone())
            .children(edges(&t, window))
    }
}
/// On Linux a window with a bar of its own has no edge of the system either: a line, and a place to take hold of it.
fn edges(t: &Theme, window: &Window) -> Vec<AnyElement> {
    const WIDE: Pixels = px(5.);
    let Decorations::Client { tiling } = window.window_decorations() else { return vec![] };
    if window.is_maximized() || window.is_fullscreen() || !cfg!(any(target_os = "linux", target_os = "freebsd")) {
        return vec![];
    }
    let free = [!tiling.top, !tiling.right, !tiling.bottom, !tiling.left];
    let line = div().absolute().inset_0().border_1().border_color(t.colours.edge).into_any_element();
    let places = [
        (ResizeEdge::Top, [true, false, false, false], CursorStyle::ResizeUpDown),
        (ResizeEdge::Right, [false, true, false, false], CursorStyle::ResizeLeftRight),
        (ResizeEdge::Bottom, [false, false, true, false], CursorStyle::ResizeUpDown),
        (ResizeEdge::Left, [false, false, false, true], CursorStyle::ResizeLeftRight),
        (ResizeEdge::TopLeft, [true, false, false, true], CursorStyle::ResizeUpLeftDownRight),
        (ResizeEdge::TopRight, [true, true, false, false], CursorStyle::ResizeUpRightDownLeft),
        (ResizeEdge::BottomRight, [false, true, true, false], CursorStyle::ResizeUpLeftDownRight),
        (ResizeEdge::BottomLeft, [false, false, true, true], CursorStyle::ResizeUpRightDownLeft),
    ];
    let hold = places.into_iter().filter(|(_, at, _)| at.iter().zip(free).all(|(at, free)| !at || free)).map(
        |(edge, [top, right, bottom, left], cursor)| {
            let corner = [top, right, bottom, left].iter().filter(|on| **on).count() == 2;
            let long = if corner { WIDE * 2. } else { WIDE };
            div()
                .absolute()
                .occlude()
                .cursor(cursor)
                .when(top || !bottom && !corner, |d| d.top_0())
                .when(bottom || !top && !corner, |d| d.bottom_0())
                .when(left || !right && !corner, |d| d.left_0())
                .when(right || !left && !corner, |d| d.right_0())
                .when(corner || top || bottom, |d| d.h(long))
                .when(corner || left || right, |d| d.w(long))
                .on_mouse_down(MouseButton::Left, move |_, window, cx| {
                    cx.stop_propagation();
                    window.start_window_resize(edge)
                })
                .into_any_element()
        },
    );
    std::iter::once(line).chain(hold).collect()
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
    let shelf = cx.new(|cx| Shelf::new(window, cx));
    let ground = cx.new(|_| Ground { view, shelf });
    cx.new(|cx| Root::new(ground, window, cx))
}
