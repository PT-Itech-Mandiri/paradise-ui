//! The views of the loaders. The docs show the code between each two marks.
use super::demo::Demo;
use gpui::prelude::*;
use gpui::{AnyElement, Context, FontWeight, Window, div, px};
use paradise_gpui::*;

// part: loader-bar
fn loader_bar() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(28.))
        .child(LoaderBar::new("small").size(LoaderSize::Small))
        .child(LoaderBar::new("plain"))
        .child(LoaderBar::new("colours").size(LoaderSize::Large).tone(LoaderTone::Theme))
        .child(LoaderBar::new("known").value(0.64).size(LoaderSize::Large).label("Uploading"))
        .into_any_element()
}
// end
// part: loader-dots
fn loader_dots() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(28.))
        .child(LoaderDots::new("small").size(LoaderSize::Small))
        .child(LoaderDots::new("plain"))
        .child(LoaderDots::new("colours").size(LoaderSize::Large).tone(LoaderTone::Theme))
        .into_any_element()
}
// end
// part: loader-fitting
fn loader_fitting() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(28.))
        .child(LoaderFitting::new("small").size(LoaderSize::Small))
        .child(LoaderFitting::new("plain"))
        .child(LoaderFitting::new("colours").size(LoaderSize::Large).tone(LoaderTone::Theme))
        .into_any_element()
}
// end
// part: loader-flange
fn loader_flange() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(28.))
        .child(LoaderFlange::new("small").size(LoaderSize::Small))
        .child(LoaderFlange::new("plain"))
        .child(LoaderFlange::new("colours").size(LoaderSize::Large).tone(LoaderTone::Theme))
        .into_any_element()
}
// end
// part: loader-gauge
fn loader_gauge() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(28.))
        .child(LoaderGauge::new("small").size(LoaderSize::Small))
        .child(LoaderGauge::new("plain"))
        .child(LoaderGauge::new("colours").size(LoaderSize::Large).tone(LoaderTone::Theme))
        .child(LoaderGauge::new("known").value(0.64).size(LoaderSize::Large).label("Uploading"))
        .into_any_element()
}
// end
// part: loader-kawung
fn loader_kawung() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(28.))
        .child(LoaderKawung::new("small").size(LoaderSize::Small))
        .child(LoaderKawung::new("plain"))
        .child(LoaderKawung::new("colours").size(LoaderSize::Large).tone(LoaderTone::Theme))
        .into_any_element()
}
// end
// part: loader-loop
fn loader_loop() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(28.))
        .child(LoaderLoop::new("small").size(LoaderSize::Small))
        .child(LoaderLoop::new("plain"))
        .child(LoaderLoop::new("colours").size(LoaderSize::Large).tone(LoaderTone::Theme))
        .into_any_element()
}
// end
// part: loader-nut
fn loader_nut() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(28.))
        .child(LoaderNut::new("small").size(LoaderSize::Small))
        .child(LoaderNut::new("plain"))
        .child(LoaderNut::new("colours").size(LoaderSize::Large).tone(LoaderTone::Theme))
        .into_any_element()
}
// end
// part: loader-ring
fn loader_ring() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(28.))
        .child(LoaderRing::new("small").size(LoaderSize::Small))
        .child(LoaderRing::new("plain"))
        .child(LoaderRing::new("colours").size(LoaderSize::Large).tone(LoaderTone::Theme))
        .child(LoaderRing::new("known").value(0.64).size(LoaderSize::Large).label("Uploading"))
        .into_any_element()
}
// end
// part: loader-wheel
fn loader_wheel() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(28.))
        .child(LoaderWheel::new("small").size(LoaderSize::Small))
        .child(LoaderWheel::new("plain"))
        .child(LoaderWheel::new("colours").size(LoaderSize::Large).tone(LoaderTone::Theme))
        .into_any_element()
}
// end
// part: pipe-progress
fn pipe_progress() -> AnyElement {
    div()
        .w(px(440.))
        .flex()
        .flex_col()
        .gap(px(20.))
        .child(PipeProgress::new("fill", "Hydrotest fill").value(0.72))
        .child(PipeProgress::new("line", "Line 2 transfer").tone(LiquidTone::Yellow))
        .into_any_element()
}
// end
// part: pipe-frame
fn pipe_frame() -> AnyElement {
    div()
        .w(px(520.))
        .child(
            PipeFrame::new("house")
                .title("Pump house")
                .tone(PipeTone::Yellow)
                .perch(Drawing::new(DrawingName::Wheel).height(px(80.)))
                .child("Line 2 runs at 6 bar. Nobody has to come."),
        )
        .into_any_element()
}
// end
// part: drawn-tick
struct Ticked {
    on: bool,
}
impl Render for Ticked {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let green = Theme::of(cx).colours.success;
        div()
            .flex()
            .items_center()
            .gap(px(16.))
            .child(DrawnTick::new("tick", self.on).size(px(48.)).colour(green))
            .child(
                Button::new("again", if self.on { "Take it away" } else { "Draw it" })
                    .variant(ButtonVariant::Outline)
                    .size(ButtonSize::Small)
                    .on_click(cx.listener(|this, _, _, cx| {
                        this.on = !this.on;
                        cx.notify();
                    })),
            )
    }
}
// end
// part: glyph
fn glyphs_of() -> AnyElement {
    div()
        .w(px(590.))
        .flex()
        .flex_wrap()
        .gap(px(16.))
        .children(glyphs::ALL.into_iter().take(14).map(|icon| {
            div()
                .w(px(60.))
                .flex()
                .flex_col()
                .items_center()
                .gap(px(6.))
                .child(div().flex().gap(px(8.)).child(Glyph::new(icon)).child(Glyph::new(icon).filled(true)))
                .child(div().text_size(px(12.)).child(icon.name))
        }))
        .into_any_element()
}
// end
// part: count-up
const DAYS: [(f64, f64, f64); 3] = [(12480., 9.6, 0.83), (8215., 6.1, 0.54), (15902., 12.3, 1.)];
struct Days {
    day: usize,
}
impl Render for Days {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (steps, far, full) = DAYS[self.day % DAYS.len()];
        let muted = Theme::of(cx).colours.muted_foreground;
        let one = |number: CountUp, size: f32, what: &'static str| {
            div()
                .flex()
                .flex_col()
                .items_center()
                .child(div().text_size(px(size)).line_height(px(size * 1.2)).font_weight(FontWeight::EXTRA_BOLD).child(number))
                .child(div().text_color(muted).child(what))
        };
        div()
            .w(px(520.))
            .flex()
            .flex_col()
            .items_center()
            .gap(px(28.))
            .child(
                div()
                    .flex()
                    .items_end()
                    .gap(px(48.))
                    .child(one(CountUp::new("steps", steps), 60., "steps"))
                    .child(one(CountUp::new("far", far).decimals(1).after(" km"), 30., "walked"))
                    .child(one(CountUp::new("full", full).percent(), 30., "of the goal")),
            )
            .child(Button::new("day", "Another day").variant(ButtonVariant::Outline).on_click(cx.listener(|this, _, _, cx| {
                this.day += 1;
                cx.notify();
            })))
    }
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::still("loader-bar", (660., 100.), loader_bar),
        Demo::still("loader-dots", (300., 110.), loader_dots),
        Demo::still("loader-fitting", (300., 110.), loader_fitting),
        Demo::still("loader-flange", (300., 110.), loader_flange),
        Demo::still("loader-gauge", (390., 110.), loader_gauge),
        Demo::still("loader-kawung", (300., 110.), loader_kawung),
        Demo::still("loader-loop", (300., 110.), loader_loop),
        Demo::still("loader-nut", (300., 110.), loader_nut),
        Demo::still("loader-ring", (390., 110.), loader_ring),
        Demo::still("loader-wheel", (300., 110.), loader_wheel),
        Demo::still("pipe-progress", (496., 220.), pipe_progress),
        Demo::still("pipe-frame", (576., 400.), pipe_frame),
        Demo::new("drawn-tick", (300., 110.), |_, _| Ticked { on: true }),
        Demo::still("glyph", (640., 220.), glyphs_of),
        Demo::new("count-up", (576., 250.), |_, _| Days { day: 0 }),
    ]
}
