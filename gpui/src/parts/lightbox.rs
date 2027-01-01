use crate::{ButtonSize, Dialog, DialogState, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{
    App, Context, Empty, Entity, ImageSource, MouseButton, ObjectFit, Pixels, Point, Role, ScrollDelta,
    SharedString, Window, div, img, point, px,
};
use std::rc::Rc;

/// A picture for a [`Lightbox`] or a [`crate::Gallery`].
#[derive(Clone)]
pub struct Media {
    pub source: ImageSource,
    /// What is seen, read aloud.
    pub alt: SharedString,
    pub caption: Option<SharedString>,
}
impl Media {
    pub fn new(source: impl Into<ImageSource>, alt: impl Into<SharedString>) -> Self {
        Self { source: source.into(), alt: alt.into(), caption: None }
    }
    pub fn caption(mut self, caption: impl Into<SharedString>) -> Self {
        self.caption = Some(caption.into());
        self
    }
}
const MOST: f32 = 5.;
/// The picture that is shown, how large, and how far it is pushed aside.
pub struct LightboxState {
    dialog: Entity<DialogState>,
    at: usize,
    zoom: f32,
    pan: Point<Pixels>,
    grip: Option<Point<Pixels>>,
}
impl LightboxState {
    pub fn new(cx: &mut Context<Self>) -> Self {
        let dialog = cx.new(DialogState::new);
        cx.observe(&dialog, |_, _, cx| cx.notify()).detach();
        Self { dialog, at: 0, zoom: 1., pan: point(px(0.), px(0.)), grip: None }
    }
    /// Opens the box at one of the pictures.
    pub fn open(&mut self, at: usize, window: &mut Window, cx: &mut Context<Self>) {
        self.go(at, cx);
        self.dialog.update(cx, |d, cx| d.open(window, cx));
    }
    pub fn index(&self) -> usize {
        self.at
    }
    /// Another picture starts as a whole again.
    pub fn go(&mut self, at: usize, cx: &mut Context<Self>) {
        (self.at, self.zoom, self.pan, self.grip) = (at, 1., point(px(0.), px(0.)), None);
        cx.notify();
    }
    fn zoom_by(&mut self, by: f32, cx: &mut Context<Self>) {
        self.zoom = (self.zoom * by).clamp(1., MOST);
        if self.zoom == 1. {
            self.pan = point(px(0.), px(0.));
        }
        cx.notify();
    }
    /// No further than the edge of the enlarged picture.
    fn push(&mut self, by: Point<Pixels>, room: (Pixels, Pixels), cx: &mut Context<Self>) {
        let far = (room.0 * (self.zoom - 1.) / 2., room.1 * (self.zoom - 1.) / 2.);
        self.pan = point((self.pan.x + by.x).max(-far.0).min(far.0), (self.pan.y + by.y).max(-far.1).min(far.1));
        cx.notify();
    }
}
#[derive(Clone)]
struct Pushed;
type Save = Rc<dyn Fn(usize, &mut Window, &mut App)>;
/// One picture at a time over the window. The wheel and a double press zoom, a drag pans, and the arrow keys go on.
#[derive(IntoElement)]
pub struct Lightbox {
    state: Entity<LightboxState>,
    items: Vec<Media>,
    label: SharedString,
    round: bool,
    on_save: Option<Save>,
}
impl Lightbox {
    pub fn new(state: &Entity<LightboxState>, items: impl IntoIterator<Item = Media>) -> Self {
        Self {
            state: state.clone(),
            items: items.into_iter().collect(),
            label: "Media viewer".into(),
            round: false,
            on_save: None,
        }
    }
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
    /// From the last on to the first.
    pub fn round(mut self) -> Self {
        self.round = true;
        self
    }
    /// A button that saves, given the place of the picture that is shown.
    pub fn on_save(mut self, then: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_save = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Lightbox {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let (dialog, at, zoom, pan) = {
            let s = self.state.read(cx);
            (s.dialog.clone(), s.at, s.zoom, s.pan)
        };
        let count = self.items.len();
        let at = at.min(count.saturating_sub(1));
        let item = self.items.into_iter().nth(at);
        let view = window.viewport_size();
        // The room of the picture: the window without the bar and the caption.
        let room = (view.width, (view.height - px(120.)).max(px(80.)));
        let round = self.round;
        let next = |by: isize| {
            let n = count as isize;
            let to = at as isize + by;
            if n == 0 { 0 } else if round { to.rem_euclid(n) as usize } else { to.clamp(0, n - 1) as usize }
        };
        let (back, on) = (next(-1), next(1));
        let state = self.state.clone();
        let key = |name: &'static str, icon: Icon, words: &'static str, off: bool, then: Rc<dyn Fn(&mut App)>| {
            IconButton::new((name, state.entity_id()), icon, words)
                .disabled(off)
                .on_click(move |_, _, cx| then(cx))
        };
        let change = |act: Rc<dyn Fn(&mut LightboxState, &mut Context<LightboxState>)>| -> Rc<dyn Fn(&mut App)> {
            let state = state.clone();
            Rc::new(move |cx| state.update(cx, |s, cx| act(s, cx)))
        };
        let save = self.on_save.map(|then| {
            IconButton::new(("save", state.entity_id()), Icon::Download, "Download")
                .on_click(move |_, window, cx| then(at, window, cx))
        });
        let close = dialog.clone();
        let bar = div()
            .flex()
            .flex_none()
            .items_center()
            .gap(px(4.))
            .p(px(8.))
            .pl(px(16.))
            .child(div().mr_auto().text_size(m.fs_small).text_color(c.muted_foreground).child(if count > 0 {
                format!("{} of {count}", at + 1)
            } else {
                "Nothing to show".into()
            }))
            .child(key("out", Icon::ZoomOut, "Zoom out", zoom <= 1., change(Rc::new(|s, cx| s.zoom_by(1. / 1.5, cx)))))
            .child(key("in", Icon::ZoomIn, "Zoom in", zoom >= MOST, change(Rc::new(|s, cx| s.zoom_by(1.5, cx)))))
            .children(save)
            .child(
                IconButton::new(("shut", state.entity_id()), Icon::X, "Close")
                    .size(ButtonSize::Usual)
                    .on_click(move |_, window, cx| close.update(cx, |d, cx| d.close(window, cx))),
            );
        let (wheel, press, drag, keys) = (state.clone(), state.clone(), state.clone(), state.clone());
        let arrow = |name: &'static str, icon: Icon, words: &'static str, to: usize| {
            let turn: Rc<dyn Fn(&mut App)> = change(Rc::new(move |s, cx| s.go(to, cx)));
            div()
                .absolute()
                .top(room.1 / 2. - m.h_md / 2.)
                .rounded(t.shape.r_control)
                .bg(c.popover)
                .child(key(name, icon, words, to == at, turn))
        };
        let (alt, caption) = item.as_ref().map_or((SharedString::default(), None), |i| (i.alt.clone(), i.caption.clone()));
        let picture = item.map(|item| {
            let size = (room.0 * zoom, room.1 * zoom);
            img(item.source)
                .absolute()
                .left((room.0 - size.0) / 2. + pan.x)
                .top((room.1 - size.1) / 2. + pan.y)
                .w(size.0)
                .h(size.1)
                .object_fit(ObjectFit::Contain)
        });
        let stage = div()
            .id(("stage", state.entity_id()))
            .role(Role::Image)
            .aria_label(alt)
            .relative()
            .flex_1()
            .min_h_0()
            .overflow_hidden()
            .bg(c.muted)
            .when(zoom > 1., |d| d.cursor_grab())
            .children(picture)
            .children((count > 1).then(|| arrow("back", Icon::ChevronLeft, "Previous", back).left(px(8.))))
            .children((count > 1).then(|| arrow("on", Icon::ChevronRight, "Next", on).right(px(8.))))
            .on_scroll(move |e, _, cx| {
                let turned = match e.delta {
                    ScrollDelta::Pixels(p) => f32::from(p.y),
                    ScrollDelta::Lines(l) => l.y * 40.,
                };
                wheel.update(cx, |s, cx| s.zoom_by((turned * 0.002).exp(), cx));
                cx.stop_propagation();
            })
            .on_mouse_down(MouseButton::Left, move |e, _, cx| {
                let (twice, from) = (e.click_count == 2, e.position);
                press.update(cx, |s, cx| {
                    s.grip = Some(from);
                    if twice {
                        s.zoom_by(if s.zoom > 1. { 0. } else { 2.5 }, cx);
                    }
                })
            })
            .on_drag(Pushed, |_, _, _, cx| cx.new(|_| Empty))
            .on_drag_move::<Pushed>(move |e, _, cx| {
                let now = e.event.position;
                drag.update(cx, |s, cx| {
                    if let Some(from) = s.grip.replace(now) {
                        s.push(point(now.x - from.x, now.y - from.y), room, cx)
                    }
                })
            });
        let body = div()
            .id(("lightbox", state.entity_id()))
            .flex()
            .flex_col()
            .w(view.width)
            .h(view.height)
            .bg(c.popover)
            .text_color(c.popover_foreground)
            .on_key_down(move |e, _, cx| {
                let step = px(60.);
                let zoomed = keys.read(cx).zoom > 1.;
                let (push, go) = match e.keystroke.key.as_str() {
                    "left" if zoomed => (Some(point(step, px(0.))), None),
                    "right" if zoomed => (Some(point(-step, px(0.))), None),
                    "left" => (None, Some(back)),
                    "right" => (None, Some(on)),
                    "up" => (Some(point(px(0.), step)), None),
                    "down" => (Some(point(px(0.), -step)), None),
                    "home" => (None, Some(0)),
                    "end" => (None, Some(count.saturating_sub(1))),
                    _ => return,
                };
                cx.stop_propagation();
                keys.update(cx, |s, cx| match (push, go) {
                    (Some(by), _) => s.push(by, room, cx),
                    (None, Some(to)) => s.go(to, cx),
                    _ => {}
                })
            })
            .child(bar)
            .child(stage)
            .child(
                div()
                    .flex_none()
                    .min_h(px(48.))
                    .px(px(16.))
                    .py(px(12.))
                    .text_center()
                    .text_size(m.fs_control)
                    .children(caption),
            );
        Dialog::new(&dialog, self.label).full().child(body)
    }
}
