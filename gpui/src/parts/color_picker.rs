use super::base::Give;
use crate::skin::{focus_of, ring};
use crate::{Icon, InputEvent, InputState, Slider, TextInput, Theme};
use gpui::prelude::*;
use gpui::{
    App, Bounds, ElementId, Empty, Hsla, MouseButton, Pixels, Point, Role, SharedString, Subscription, Window, div,
    linear_color_stop, linear_gradient, px, relative,
};
use gpui_base::ElementExt as _;
use std::rc::Rc;

/// `#abc`, `AABBCC` and the like as `#aabbcc`, or nothing for what is not a colour.
pub fn normal_hex(text: &str) -> Option<String> {
    let raw = text.trim().trim_start_matches('#').to_ascii_lowercase();
    if !raw.bytes().all(|b| b.is_ascii_hexdigit()) {
        return None;
    }
    match raw.len() {
        3 => Some(format!("#{}", raw.chars().flat_map(|c| [c, c]).collect::<String>())),
        6 => Some(format!("#{raw}")),
        _ => None,
    }
}
/// Hue 0 to 359, saturation and brightness 0 to 1.
#[derive(Clone, Copy, PartialEq)]
struct Hsv(f32, f32, f32);
impl Hsv {
    fn rgb(self) -> [u8; 3] {
        let Self(h, s, v) = self;
        [5., 3., 1.].map(|n| {
            let k = (n + h / 60.) % 6.;
            (255. * (v - v * s * k.min(4. - k).clamp(0., 1.))).round() as u8
        })
    }
    fn hex(self) -> String {
        let [r, g, b] = self.rgb();
        format!("#{r:02x}{g:02x}{b:02x}")
    }
    fn parse(hex: &str) -> Self {
        let n = normal_hex(hex).and_then(|h| u32::from_str_radix(&h[1..], 16).ok()).unwrap_or(0);
        let [r, g, b] = [16, 8, 0].map(|at| ((n >> at) & 255) as f32 / 255.);
        let v = r.max(g).max(b);
        let d = v - r.min(g).min(b);
        let h = if d == 0. {
            0.
        } else if v == r {
            (g - b) / d
        } else if v == g {
            (b - r) / d + 2.
        } else {
            (r - g) / d + 4.
        };
        Self((h * 60. + 360.) % 360., if v > 0. { d / v } else { 0. }, v)
    }
}
fn paint(hex: &str) -> Hsla {
    let n = u32::from_str_radix(hex.trim_start_matches('#'), 16).unwrap_or(0);
    gpui::rgb(n).into()
}
/// Black or white, whichever is read on that colour.
fn ink_on(hex: &str) -> Hsla {
    let [r, g, b] = Hsv::parse(hex).rgb().map(f32::from);
    if r * 0.299 + g * 0.587 + b * 0.114 > 150. { gpui::black() } else { gpui::white() }
}
struct Picked {
    hsv: Hsv,
    field: gpui::Entity<InputState>,
    area: Bounds<Pixels>,
    _typed: Subscription,
}
/// One colour, as `#rrggbb`: an area of hue and saturation, the brightness, the field and, when there are some, the swatches.
/// You keep the value.
#[derive(IntoElement)]
pub struct ColorPicker {
    id: ElementId,
    value: SharedString,
    swatches: Vec<(SharedString, SharedString)>,
    on_change: Option<Give<SharedString>>,
}
#[derive(Clone)]
struct Held(ElementId);
impl ColorPicker {
    pub fn new(id: impl Into<ElementId>, value: impl Into<SharedString>) -> Self {
        Self { id: id.into(), value: value.into(), swatches: vec![], on_change: None }
    }
    /// A ready colour and its name.
    pub fn swatch(mut self, hex: impl Into<SharedString>, name: impl Into<SharedString>) -> Self {
        self.swatches.push((hex.into(), name.into()));
        self
    }
    pub fn on_change(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for ColorPicker {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let value = normal_hex(&self.value).unwrap_or_else(|| "#000000".into());
        let on_change = self.on_change.clone();
        let picked = window.use_keyed_state((self.id.clone(), "picked"), cx, |window, cx| {
            let field = cx.new(|cx| InputState::new(window, cx).default_value(value.clone()));
            let then = on_change.clone();
            // What is typed counts as soon as it is a whole colour.
            let typed = window.subscribe(&field, cx, move |field, event: &InputEvent, window, cx| {
                if matches!(event, InputEvent::Change)
                    && field.read(cx).presentation().focus_handle().is_focused(window)
                {
                    let words = field.read(cx).value();
                    if words.trim_start_matches('#').len() == 6
                        && let Some(hex) = normal_hex(&words)
                        && let Some(then) = &then
                    {
                        then(&hex.into(), window, cx)
                    }
                }
            });
            Picked { hsv: Hsv::parse(&value), field, area: Bounds::default(), _typed: typed }
        });
        let (mut hsv, field) = {
            let p = picked.read(cx);
            (p.hsv, p.field.clone())
        };
        // Black and white have no hue of their own, so the one that was picked is kept as long as it gives the value.
        if hsv.hex() != value {
            hsv = Hsv::parse(&value);
            picked.update(cx, |p, _| p.hsv = hsv);
        }
        if !field.read(cx).presentation().focus_handle().is_focused(window) && field.read(cx).value().as_ref() != value {
            field.update(cx, |f, cx| f.set_value(value.clone(), window, cx));
        }
        let set: Rc<dyn Fn(Hsv, &mut Window, &mut App)> = {
            let (picked, then) = (picked.clone(), self.on_change.clone());
            Rc::new(move |to, window, cx| {
                picked.update(cx, |p, cx| {
                    p.hsv = to;
                    cx.notify();
                });
                if let Some(then) = &then {
                    then(&to.hex().into(), window, cx)
                }
            })
        };
        let at = {
            let (picked, set) = (picked.clone(), set.clone());
            Rc::new(move |p: Point<Pixels>, window: &mut Window, cx: &mut App| {
                let b = picked.read(cx).area;
                if b.size.width <= px(0.) || b.size.height <= px(0.) {
                    return;
                }
                let x = ((p.x - b.left()) / b.size.width).clamp(0., 1.);
                let y = ((p.y - b.top()) / b.size.height).clamp(0., 1.);
                let now = picked.read(cx).hsv;
                set(Hsv((x * 359.).round(), 1. - y, now.2), window, cx)
            })
        };
        let (press, drag, key) = (at.clone(), at, self.id.clone());
        let (focus, ringed) = focus_of(&(self.id.clone(), "area").into(), window, cx);
        let corner = s.r_field;
        // The colours are what is being chosen, so they are written out and not taken from the theme.
        let hues = (0..6).map(|i| {
            let stop = |n: i32, at| linear_color_stop(paint(&Hsv(n as f32 * 60. % 360., 1., 1.).hex()), at);
            let one = div().flex_1().h_full().bg(linear_gradient(90., stop(i, 0.), stop(i + 1, 1.)));
            match i {
                0 => one.rounded_l(corner),
                5 => one.rounded_r(corner),
                _ => one,
            }
        });
        let white = gpui::white();
        let measure = picked.clone();
        let keys = set.clone();
        let focus_press = focus.clone();
        let thumb = div()
            .absolute()
            .left(relative(hsv.0 / 359.))
            .top(relative(1. - hsv.1))
            .ml(px(-10.))
            .mt(px(-10.))
            .size(px(20.))
            .rounded_full()
            .border_1()
            .border_color(c.foreground)
            .child(div().size_full().rounded_full().border_2().border_color(c.card).bg(paint(&value)));
        let area = div()
            .id((self.id.clone(), "area"))
            .role(Role::Slider)
            .aria_label(SharedString::from(format!(
                "Hue {} degrees, saturation {} percent, {value}",
                hsv.0.round(),
                (hsv.1 * 100.).round()
            )))
            .track_focus(&focus.tab_stop(true))
            .relative()
            .h(px(160.))
            .w_full()
            .cursor_crosshair()
            .child(div().absolute().inset_0().flex().children(hues))
            .child(div().absolute().inset_0().rounded(corner).bg(linear_gradient(
                180.,
                linear_color_stop(white.opacity(0.), 0.),
                linear_color_stop(white, 1.),
            )))
            .child(div().absolute().inset_0().rounded(corner).border_1().border_color(c.edge))
            .child(thumb)
            .when(ringed, |d| d.child(ring(&t, corner, px(2.))))
            .on_prepaint(move |b, _, cx| measure.update(cx, |p, _| p.area = b))
            .on_mouse_down(MouseButton::Left, move |e, window, cx| {
                window.prevent_default();
                focus_press.focus(window, cx);
                press(e.position, window, cx)
            })
            .on_drag(Held(key.clone()), |_, _, _, cx| cx.new(|_| Empty))
            .on_drag_move::<Held>(move |e, window, cx| {
                if e.drag(cx).0 == key {
                    drag(e.event.position, window, cx)
                }
            })
            .on_key_down(move |e, window, cx| {
                let step = if e.keystroke.modifiers.shift { 10. } else { 1. };
                let Hsv(h, s, v) = hsv;
                let (h, s) = match e.keystroke.key.as_str() {
                    "left" => (h - step, s),
                    "right" => (h + step, s),
                    "up" => (h, s + step / 100.),
                    "down" => (h, s - step / 100.),
                    "home" => (0., s),
                    "end" => (359., s),
                    _ => return,
                };
                cx.stop_propagation();
                keys(Hsv(h.clamp(0., 359.), s.clamp(0., 1.), v), window, cx)
            });
        let bright = {
            let set = set.clone();
            Slider::new((self.id.clone(), "bright"), "Brightness")
                .value((hsv.2 * 100.).round())
                .on_change(move |v, window, cx| set(Hsv(hsv.0, hsv.1, v[0] / 100.), window, cx))
        };
        let typed = div()
            .flex()
            .items_center()
            .gap(px(8.))
            .child(div().flex_none().size(m.h_md).rounded(s.r_field).border_1().border_color(c.edge).bg(paint(&value)))
            .child(div().flex_1().min_w_0().font_family(t.fonts.mono.clone()).child(TextInput::new(&field).label("Hex colour")));
        let swatches = (!self.swatches.is_empty()).then(|| {
            div().flex().flex_wrap().gap(px(8.)).children(self.swatches.into_iter().map(|(hex, name)| {
                let colour = normal_hex(&hex).unwrap_or_else(|| "#000000".into());
                let on = colour == value;
                let id: ElementId = (self.id.clone(), name.clone()).into();
                let then = self.on_change.clone();
                let give: SharedString = colour.clone().into();
                let press: super::base::Then = Rc::new(move |window, cx| {
                    if let Some(then) = &then {
                        then(&give, window, cx)
                    }
                });
                let (button, ringed) = super::base::pressable(&id, name, false, Some(press), window, cx);
                button
                    .relative()
                    .justify_center()
                    .size(px(28.))
                    .rounded_full()
                    .border_1()
                    .border_color(c.edge)
                    .bg(paint(&colour))
                    .when(on, |d| d.aria_selected(true).child(Icon::Check.size(px(16.)).colour(ink_on(&colour))))
                    .when(ringed, |d| d.child(ring(&t, px(14.), px(2.))))
            }))
        });
        div()
            .id(self.id.clone())
            .role(Role::Group)
            .aria_label("Colour")
            .flex()
            .flex_col()
            .gap(px(12.))
            .w_full()
            .max_w(px(288.))
            .child(area)
            .child(bright)
            .child(typed)
            .children(swatches)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn a_colour_goes_there_and_back() {
        assert_eq!(normal_hex(" AbC "), Some("#aabbcc".into()));
        assert_eq!(normal_hex("12345"), None);
        assert_eq!(normal_hex("zzz"), None);
        for hex in ["#000000", "#ffffff", "#3366cc", "#d71920", "#0a7f5a"] {
            assert_eq!(Hsv::parse(hex).hex(), hex);
        }
    }
}
