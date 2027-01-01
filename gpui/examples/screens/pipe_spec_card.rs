//! A steel pipe on a card: its section drawn from its measures, its sizes and weight and what is in the yard. The stock is
//! invented; the mass is that of steel, from the outside and the wall.
use super::app_shell::{col, row};
use gpui::prelude::*;
use gpui::{Context, FontWeight, Image, ImageFormat, SharedString, Window, div, img, px, relative, rgb};
use paradise_gpui::*;
use std::sync::Arc;

struct Spec {
    id: &'static str,
    nps: &'static str,
    schedule: &'static str,
    od: f32,
    wall: f32,
    stock: u32,
    room: u32,
}
macro_rules! spec {
    ($id:literal, $nps:literal, $schedule:literal, $od:literal, $wall:literal, $stock:literal, $room:literal) => {
        Spec { id: $id, nps: $nps, schedule: $schedule, od: $od, wall: $wall, stock: $stock, room: $room }
    };
}
const SPECS: [Spec; 4] = [
    spec!("8-s40", "8\"", "SCH 40", 219.1, 8.18, 148, 200),
    spec!("10-s40", "10\"", "SCH 40", 273.0, 9.27, 92, 200),
    spec!("12-s80", "12\"", "SCH 80", 323.9, 17.48, 64, 120),
    spec!("16-s80", "16\"", "SCH 80", 406.4, 21.44, 24, 100),
];

/// Steel pipe mass in kg per metre, from the outside diameter and the wall in mm.
fn mass(od: f32, wall: f32) -> f32 {
    0.0246615 * (od - wall) * wall
}

/// The section on blueprint paper, 320 by 180. The words are laid over it.
fn section(spec: &Spec) -> Arc<Image> {
    let outer = 56.;
    let inner = (outer - spec.wall / spec.od * outer * 2.4_f32).max(22.);
    let (x, y) = (114., 96.);
    let (top, bottom, wall, edge) = (y - outer, y + outer, x + inner, x + outer);
    let svg = format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="960" height="540"><defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#dcebff" stroke-opacity="0.12"/></pattern><pattern id="h" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><path d="M0 0V8" stroke="#dcebff" stroke-opacity="0.42" stroke-width="1.4"/></pattern></defs><rect width="320" height="180" fill="#10202e"/><rect width="320" height="180" fill="url(#g)"/><rect x="6" y="6" width="308" height="168" fill="none" stroke="#dcebff" stroke-opacity="0.35" stroke-width="1.2"/><path d="M34 {y}H196M{x} 30V164" stroke="#dcebff" stroke-opacity="0.35" stroke-dasharray="8 4 2 4"/><circle cx="{x}" cy="{y}" r="{outer}" fill="url(#h)" stroke="#dcebff" stroke-width="2.2"/><circle cx="{x}" cy="{y}" r="{inner}" fill="#10202e" stroke="#dcebff" stroke-width="1.8"/><g stroke="#ff8a3c"><path d="M{x} {top}H210M{x} {bottom}H210" stroke-opacity="0.7"/><path d="M202 {top}V{bottom}" stroke-width="1.5"/><path d="M{wall} {y}H{edge}" stroke-width="2.4"/></g></svg>"##
    );
    Arc::new(Image::from_bytes(ImageFormat::Svg, svg.into_bytes()))
}

pub struct PipeSpecCard {
    size: SharedString,
}
impl PipeSpecCard {
    pub fn new(_: &mut Window, _: &mut Context<Self>) -> Self {
        Self { size: "12-s80".into() }
    }
}
impl Render for PipeSpecCard {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let spec = SPECS.iter().find(|s| s.id == self.size.as_ref()).unwrap_or(&SPECS[2]);
        let per_metre = mass(spec.od, spec.wall);
        let code = format!(
            "PIPE SA/A106-B API-5L-B B36.10 SMLS BE 6M {:.1}x{:.2}MM ({} {})",
            spec.od, spec.wall, spec.nps, spec.schedule
        );
        let good = spec.stock > 40;
        // A place on the drawing, in the measures of the drawing.
        let at = |x: f32, y: f32, words: String, colour: u32| {
            div()
                .absolute()
                .left(relative(x / 320.))
                .top(relative((y - 9.) / 180.))
                .font_family(t.fonts.mono.clone())
                .font_weight(FontWeight::BOLD)
                .text_size(px(12.))
                .text_color(rgb(colour))
                .child(words)
        };
        let diagram = div()
            .relative()
            .w_full()
            .map(|mut d| {
                d.style().aspect_ratio = Some(320. / 180.);
                d
            })
            .child(img(section(spec)).absolute().top_0().left_0().size_full())
            .child(at(16., 19., "ASME B36.10M · SMLS BE 6M".into(), 0xdcebff))
            .child(at(214., 90., format!("OD {:.1}", spec.od), 0xff8a3c))
            .child(at(214., 106., format!("WT {:.2} mm", spec.wall), 0xdcebff))
            .child(at(214., 130., "BEVEL 37.5°".into(), 0xf5c400));
        let mut sizes = SegmentedControl::new("size", "Nominal pipe size", self.size.clone()).small();
        for s in &SPECS {
            sizes = sizes.segment(Segment::new(s.id, format!("{} {}", s.nps, s.schedule.replace("SCH ", "S"))));
        }
        let sizes = sizes.on_change({
            let this = cx.entity();
            move |value, _, cx| {
                let value = value.clone();
                this.update(cx, |this, cx| {
                    this.size = value;
                    cx.notify();
                })
            }
        });
        let stock = Meter::new("stock", "Bay 2 stock allocation", spec.stock as f32)
            .ends(0., spec.room as f32)
            .words(format!("{} / {} pcs", spec.stock, spec.room))
            .tone(if good { MeterTone::Success } else { MeterTone::Warning });
        let label = format!("{} {}", spec.nps, spec.schedule);
        let buttons = row(8.)
            .child(div().flex_1().flex().child(
                Button::new("add", "Add to quotation").icon(Icon::Plus).full().on_click(move |_, window, cx| {
                    toast(
                        Toast::new(format!("Added {label} pipe"))
                            .text("1 joint (6 m) added to the quotation tray.")
                            .tone(Tone::Success),
                        window,
                        cx,
                    );
                }),
            ))
            .child(
                Button::new("certificate", "Mill cert")
                    .variant(ButtonVariant::Outline)
                    .icon(Icon::svg(glyphs::CERTIFICATE.outline))
                    .on_click(|_, window, cx| {
                        toast(
                            Toast::new("Mill certificate preview")
                                .text("EN 10204 3.1 heat lot H-88412 ready.")
                                .tone(Tone::Info),
                            window,
                            cx,
                        );
                    }),
            );
        let card = Card::new()
            .title(format!("Seamless Line Pipe {} {}", spec.nps, spec.schedule))
            .text(code)
            .action(
                Badge::new(format!("{} in yard", spec.stock))
                    .variant(if good { BadgeVariant::Success } else { BadgeVariant::Warning })
                    .dot(),
            )
            .child(
                col(16.)
                    .child(diagram)
                    .child(
                        row(8.)
                            .flex_wrap()
                            .justify_between()
                            .child(
                                Badge::new("Carbon steel seamless")
                                    .variant(BadgeVariant::Info)
                                    .icon(Icon::svg(glyphs::PIPE.outline)),
                            )
                            .child(sizes),
                    )
                    .child(
                        DescriptionList::new()
                            .columns(2)
                            .item("Outside diameter", format!("{:.1} mm", spec.od))
                            .item("Wall thickness", format!("{:.2} mm", spec.wall))
                            .item("Mass per metre", format!("{per_metre:.2} kg/m"))
                            .item("6 m joint mass", format!("{:.1} kg", per_metre * 6.)),
                    )
                    .child(stock)
                    .child(buttons),
            );
        div()
            .id("pipe")
            .size_full()
            .overflow_y_scroll()
            .p(px(16.))
            .bg(c.background)
            .text_color(c.foreground)
            .child(div().w_full().max_w(px(480.)).mx_auto().child(card))
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn the_mass_is_that_of_steel() {
        assert!((super::mass(323.9, 17.48) - 132.08).abs() < 0.1);
    }
}
