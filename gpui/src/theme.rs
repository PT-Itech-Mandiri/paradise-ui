use crate::colour::CLEAR;
use crate::fonts::{self, Fonts};
use crate::tokens::{self, AccentId, Colours, Curve, DensityId, Metrics, Shape, StyleId};
use gpui::{App, Global, Pixels, Window, WindowAppearance, px};
use gpui_base::motion::LinearStop;
use gpui_base::{Easing, Transition};
use std::rc::Rc;
use std::time::Duration;

/// Light or dark, or whatever the system says.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum Mode {
    Light,
    Dark,
    #[default]
    System,
}
/// The four choices that make a look. Each can change while the app runs, see [`change`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub struct Look {
    pub style: StyleId,
    pub accent: AccentId,
    /// `None` is the density the style comes with.
    pub density: Option<DensityId>,
    pub mode: Mode,
}
/// Every value the parts read. Take it with [`Theme::of`].
#[derive(Clone, Debug, PartialEq)]
pub struct Theme {
    pub look: Look,
    pub dark: bool,
    pub colours: Colours,
    pub metrics: Metrics,
    pub shape: Shape,
    pub fonts: Fonts,
}
type Adjust = Rc<dyn Fn(&mut Theme)>;
struct Current {
    theme: Rc<Theme>,
    adjust: Option<Adjust>,
}
impl Global for Current {}

impl Theme {
    pub fn new(look: Look, dark: bool) -> Self {
        let colours = tokens::colours(look.style, dark, look.accent);
        let metrics = tokens::metrics(look.density.unwrap_or(look.style.density()));
        let shape = tokens::shape(look.style, dark, &colours, &metrics);
        Self { look, dark, colours, metrics, shape, fonts: Fonts::default() }
    }
    /// The look of now. Without [`crate::init`] it is the first one, in light.
    pub fn of(cx: &App) -> Rc<Theme> {
        cx.try_global::<Current>()
            .map_or_else(|| Rc::new(Theme::new(Look::default(), false)), |c| c.theme.clone())
    }
    /// How a control goes down under the hand.
    pub fn press(&self) -> Transition {
        way(self.shape.t_press, self.shape.ease)
    }
    /// How it comes up again, and how a colour changes.
    pub fn fast(&self) -> Transition {
        way(self.shape.t_fast, self.shape.ease)
    }
    /// How a menu or a list opens.
    pub fn pop(&self) -> Transition {
        way(self.shape.t_pop, self.shape.ease)
    }
    /// How anything goes away.
    pub fn out(&self) -> Transition {
        way(self.shape.t_out, self.shape.ease)
    }
    /// How a dialog or a toast comes.
    pub fn boxed(&self) -> Transition {
        way(self.shape.t_box, self.shape.ease_glide)
    }
    /// How something goes to another place, such as the edge of a sidebar.
    pub fn glide(&self) -> Transition {
        way(self.shape.t_glide, self.shape.ease_glide)
    }
    /// How a mark goes to what is chosen: a knob, the ground of a tab, a tick.
    pub fn mark(&self) -> Transition {
        way(self.shape.t_glide, self.shape.ease_mark)
    }
    /// The size of a title in a card or a window.
    pub fn title_size(&self) -> Pixels {
        self.metrics.fs_control * 1.12
    }
}
fn way(time: Duration, curve: Curve) -> Transition {
    let easing = match curve {
        Curve::Bezier([a, b, c, d]) => Easing::cubic_bezier(a, b, c, d),
        Curve::Points(points) => Easing::linear_stops(points.iter().map(|p| LinearStop::new(*p))),
    };
    match easing {
        Ok(easing) => Transition::new(time).easing(easing),
        Err(_) => Transition::new(time),
    }
}

fn dark(mode: Mode, cx: &App) -> bool {
    match mode {
        Mode::Light => false,
        Mode::Dark => true,
        Mode::System => matches!(
            cx.window_appearance(),
            WindowAppearance::Dark | WindowAppearance::VibrantDark
        ),
    }
}
fn build(look: Look, dark: bool, adjust: Option<Adjust>, cx: &mut App) {
    let mut theme = Theme::new(look, dark);
    if cx.reduce_motion() {
        let s = &mut theme.shape;
        for time in [&mut s.t_press, &mut s.t_fast, &mut s.t_pop, &mut s.t_out, &mut s.t_box, &mut s.t_glide] {
            *time = Duration::ZERO;
        }
    }
    if let Some(adjust) = &adjust {
        adjust(&mut theme);
    }
    // gpui-base paints a few things by itself, such as the mark behind chosen text, and reads its own names for that.
    let c = &theme.colours;
    let base = gpui_base::Theme::global_mut(cx);
    let to = &mut base.tokens.colors;
    to.background = c.background;
    to.foreground = c.foreground;
    to.surface = c.card;
    to.surface_foreground = c.card_foreground;
    to.primary = c.primary;
    to.primary_foreground = c.primary_foreground;
    to.secondary = c.secondary;
    to.secondary_foreground = c.secondary_foreground;
    to.muted = c.muted;
    to.muted_foreground = c.muted_foreground;
    to.accent = c.accent;
    to.accent_foreground = c.accent_foreground;
    to.destructive = c.destructive;
    to.destructive_foreground = c.destructive_soft;
    to.border = c.border;
    to.input = c.input;
    to.ring = c.ring;
    to.selection = c.primary.opacity(0.28);
    base.appearance = if theme.dark {
        gpui_base::ThemeAppearance::Dark
    } else {
        gpui_base::ThemeAppearance::Light
    };
    cx.set_global(Current { theme: Rc::new(theme), adjust });
    cx.refresh_windows();
}
pub(crate) fn init(look: Look, cx: &mut App) -> gpui::Result<()> {
    gpui_base::init(cx);
    fonts::load(cx)?;
    let dark = dark(look.mode, cx);
    build(look, dark, None, cx);
    Ok(())
}
/// Changes the look of every window at once: `change(cx, |look| look.style = StyleId::Pop)`.
pub fn change(cx: &mut App, with: impl FnOnce(&mut Look)) {
    let mut look = Theme::of(cx).look;
    with(&mut look);
    let dark = dark(look.mode, cx);
    let adjust = cx.try_global::<Current>().and_then(|c| c.adjust.clone());
    build(look, dark, adjust, cx);
}
/// Less movement, for people who asked for that. GPUI does not read the setting of the system, so the app has to ask for it.
pub fn calm(cx: &mut App, on: bool) {
    cx.set_reduce_motion(on);
    change(cx, |_| {});
}
/// Values of your own on top of every look, such as the colour of your company. Runs again after each [`change`].
pub fn adjust(cx: &mut App, with: impl Fn(&mut Theme) + 'static) {
    let now = Theme::of(cx);
    build(now.look, now.dark, Some(Rc::new(with)), cx);
}
/// In [`Mode::System`] the windows go along when the system turns light or dark.
pub(crate) fn follow(window: &mut Window) {
    window
        .observe_window_appearance(|window, cx| {
            let now = Theme::of(cx);
            let is = matches!(
                window.appearance(),
                WindowAppearance::Dark | WindowAppearance::VibrantDark
            );
            if now.look.mode == Mode::System && now.dark != is {
                let adjust = cx.try_global::<Current>().and_then(|c| c.adjust.clone());
                build(now.look, is, adjust, cx);
            }
        })
        .detach();
}

/// The colour a button's line has: `edge` where the style draws one, nothing elsewhere.
pub(crate) fn visible(width: Pixels, colour: gpui::Hsla) -> (Pixels, gpui::Hsla) {
    if colour.a == 0. { (px(0.), CLEAR) } else { (width, colour) }
}
