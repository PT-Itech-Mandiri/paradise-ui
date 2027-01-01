use gpui::{
    AnyWindowHandle, App, Entity, HeadlessAppContext, KeyUpEvent, Keystroke, Modifiers, MouseButton, MouseDownEvent, MouseMoveEvent,
    MouseUpEvent, Pixels, PlatformInput, Point, Render, Window, point, px, size,
};
use paradise_gpui::{self as ui, Look, Mode};
use std::sync::Arc;
use std::time::Duration;

/// GPUI without a screen, with our fonts and in light.
pub fn headless() -> HeadlessAppContext {
    let letters = gpui_platform::current_platform(true).text_system();
    let mut cx = HeadlessAppContext::with_platform(letters, Arc::new(()), gpui_platform::current_headless_renderer);
    cx.update(|cx| ui::init(Look { mode: Mode::Light, ..Look::default() }, cx)).expect("the fonts");
    cx
}
/// One window that is drawn, pressed and typed in.
pub struct Shots<'a> {
    pub cx: &'a mut HeadlessAppContext,
    pub window: AnyWindowHandle,
    pub to: String,
}
impl<'a> Shots<'a> {
    pub fn open<V: Render>(
        cx: &'a mut HeadlessAppContext,
        to: &str,
        (wide, high): (f32, f32),
        view: impl FnOnce(&mut Window, &mut App) -> Entity<V>,
    ) -> (Self, Entity<V>) {
        let mut made = None;
        let window = cx
            .open_window(size(px(wide), px(high)), |window, cx| {
                ui::root(
                    |window, cx| {
                        let one = view(window, cx);
                        made = Some(one.clone());
                        one
                    },
                    window,
                    cx,
                )
            })
            .expect("a window")
            .into();
        cx.simulate_window_scale_factor_change(window, 2.);
        let mut shots = Self { cx, window, to: to.into() };
        shots.settle(4);
        (shots, made.expect("the view"))
    }
    /// Lets everything that moves come to rest, frame by frame.
    pub fn settle(&mut self, frames: usize) {
        for _ in 0..frames {
            self.cx
                .update_window(self.window, |_, window, cx| {
                    window.simulate_next_frame(cx);
                    window.refresh();
                })
                .expect("the window");
            self.cx.run_until_parked();
            self.cx.advance_clock(Duration::from_millis(40));
        }
    }
    pub fn send(&mut self, event: PlatformInput) {
        self.cx
            .update_window(self.window, |_, window, cx| {
                window.dispatch_event(event, cx);
            })
            .expect("the window");
        self.cx.run_until_parked();
    }
    pub fn over(&mut self, x: f32, y: f32) {
        self.send(PlatformInput::MouseMove(MouseMoveEvent { position: at(x, y), ..Default::default() }));
    }
    pub fn down(&mut self, x: f32, y: f32) {
        self.send(PlatformInput::MouseDown(MouseDownEvent {
            position: at(x, y),
            button: MouseButton::Left,
            modifiers: Modifiers::default(),
            click_count: 1,
            first_mouse: false,
        }));
    }
    pub fn up(&mut self, x: f32, y: f32) {
        self.send(PlatformInput::MouseUp(MouseUpEvent {
            position: at(x, y),
            button: MouseButton::Left,
            modifiers: Modifiers::default(),
            click_count: 1,
        }));
    }
    /// A press of the right button.
    // Not every program of the examples uses it.
    #[allow(dead_code)]
    pub fn right(&mut self, x: f32, y: f32) {
        self.over(x, y);
        let (button, modifiers) = (MouseButton::Right, Modifiers::default());
        self.send(PlatformInput::MouseDown(MouseDownEvent { position: at(x, y), button, modifiers, click_count: 1, first_mouse: false }));
        self.send(PlatformInput::MouseUp(MouseUpEvent { position: at(x, y), button, modifiers, click_count: 1 }));
    }
    pub fn press(&mut self, x: f32, y: f32) {
        self.over(x, y);
        self.down(x, y);
        self.up(x, y);
        self.settle(12);
    }
    /// Down and up again: a control is pressed when the key comes up.
    pub fn keys(&mut self, keys: &'static str) {
        for key in keys.split(' ') {
            let key = Keystroke::parse(key).expect("a key");
            self.cx
                .update_window(self.window, |_, window, cx| window.dispatch_keystroke(key.clone(), cx))
                .expect("the window");
            self.cx.run_until_parked();
            self.send(PlatformInput::KeyUp(KeyUpEvent { keystroke: key }));
        }
        self.settle(2);
    }
    pub fn save(&mut self, name: &str) {
        let picture = self.cx.capture_screenshot(self.window).expect("a picture");
        let file = format!("{}/{name}.png", self.to);
        picture.save(&file).expect("a file");
        println!("{file} {}x{}", picture.width(), picture.height());
    }
}
pub fn at(x: f32, y: f32) -> Point<Pixels> {
    point(px(x), px(y))
}
