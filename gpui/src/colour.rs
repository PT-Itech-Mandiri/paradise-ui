use gpui::{BoxShadow, Hsla, Pixels, Rgba, point, px};

pub(crate) const CLEAR: Hsla = Hsla { h: 0., s: 0., l: 0., a: 0. };

pub(crate) fn hex(value: u32) -> Hsla {
    gpui::rgb(value).into()
}
/// A shadow with the numbers of CSS. GPUI wants the deviation of the blur, which in CSS is half of the number.
pub(crate) fn shadow(x: f32, y: f32, blur: f32, spread: f32, color: Hsla, inset: bool) -> BoxShadow {
    BoxShadow {
        color,
        offset: point(px(x), px(y)),
        blur_radius: px(blur / 2.),
        spread_radius: px(spread),
        inset,
    }
}

fn linear(c: f32) -> f32 {
    if c <= 0.04045 { c / 12.92 } else { ((c + 0.055) / 1.055).powf(2.4) }
}
fn gamma(c: f32) -> f32 {
    let c = c.clamp(0., 1.);
    if c <= 0.003_130_8 { c * 12.92 } else { 1.055 * c.powf(1. / 2.4) - 0.055 }
}
fn oklab(c: Rgba) -> [f32; 3] {
    let (r, g, b) = (linear(c.r), linear(c.g), linear(c.b));
    let l = (0.412_221_46 * r + 0.536_332_55 * g + 0.051_445_995 * b).cbrt();
    let m = (0.211_903_5 * r + 0.680_699_5 * g + 0.107_396_96 * b).cbrt();
    let s = (0.088_302_46 * r + 0.281_718_85 * g + 0.629_978_7 * b).cbrt();
    [
        0.210_454_26 * l + 0.793_617_8 * m - 0.004_072_047 * s,
        1.977_998_5 * l - 2.428_592_2 * m + 0.450_593_7 * s,
        0.025_904_037 * l + 0.782_771_77 * m - 0.808_675_77 * s,
    ]
}
fn rgba([l, a, b]: [f32; 3], alpha: f32) -> Rgba {
    let x = (l + 0.396_337_78 * a + 0.215_803_76 * b).powi(3);
    let y = (l - 0.105_561_346 * a - 0.063_854_17 * b).powi(3);
    let z = (l - 0.089_484_18 * a - 1.291_485_5 * b).powi(3);
    Rgba {
        r: gamma(4.076_741_7 * x - 3.307_711_6 * y + 0.230_969_94 * z),
        g: gamma(-1.268_438 * x + 2.609_757_4 * y - 0.341_319_4 * z),
        b: gamma(-0.004_196_086 * x - 0.703_418_6 * y + 1.707_614_7 * z),
        a: alpha,
    }
}
/// `color-mix(in oklab, …)`: 0 is all `from`, 1 is all `to`. The same sum the web version makes, so a hover has the same colour.
pub fn mix(from: Hsla, to: Hsla, amount: f32) -> Hsla {
    let t = amount.clamp(0., 1.);
    if t == 0. || from == to {
        return from;
    }
    if t == 1. {
        return to;
    }
    let alpha = from.a + (to.a - from.a) * t;
    if alpha <= 0. {
        return CLEAR;
    }
    let (a, b) = (oklab(from.into()), oklab(to.into()));
    let one = |i: usize| (a[i] * from.a * (1. - t) + b[i] * to.a * t) / alpha;
    rgba([one(0), one(1), one(2)], alpha).into()
}

/// What `opacity` gives in CSS: the finished colour over what is behind it. GPUI fades every layer by itself instead, so
/// the words of a faded button would fade a second time on their ground.
pub(crate) fn faded(colour: Hsla, keep: f32, behind: Hsla) -> Hsla {
    if colour.a == 0. {
        return colour;
    }
    let (a, b) = (Rgba::from(colour), Rgba::from(behind));
    let one = |a: f32, b: f32| a * keep + b * (1. - keep);
    Rgba { r: one(a.r, b.r), g: one(a.g, b.g), b: one(a.b, b.b), a: colour.a }.into()
}

/// `brightness` of CSS.
pub(crate) fn toned(colour: Hsla, by: f32) -> Hsla {
    if by >= 1. {
        return colour;
    }
    let c = Rgba::from(colour);
    Rgba { r: c.r * by, g: c.g * by, b: c.b * by, a: c.a }.into()
}
pub(crate) fn between(from: Pixels, to: Pixels, amount: f32) -> Pixels {
    from + (to - from) * amount
}
/// One set of shadows on its way to another. What one of them lacks comes out of nothing, as in CSS.
pub(crate) fn blend_shadows(from: &[BoxShadow], to: &[BoxShadow], amount: f32) -> Vec<BoxShadow> {
    (0..from.len().max(to.len()))
        .filter_map(|i| {
            let any = from.get(i).or(to.get(i))?;
            let none = BoxShadow {
                color: any.color.opacity(0.),
                inset: any.inset,
                ..shadow(0., 0., 0., 0., CLEAR, false)
            };
            let (a, b) = (from.get(i).unwrap_or(&none), to.get(i).unwrap_or(&none));
            Some(BoxShadow {
                color: mix(a.color, b.color, amount),
                offset: point(
                    between(a.offset.x, b.offset.x, amount),
                    between(a.offset.y, b.offset.y, amount),
                ),
                blur_radius: between(a.blur_radius, b.blur_radius, amount).max(px(0.)),
                spread_radius: between(a.spread_radius, b.spread_radius, amount),
                inset: a.inset,
            })
        })
        .filter(|s| s.color.a > 0.)
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn bytes(c: Hsla) -> [u8; 3] {
        let c: Rgba = c.into();
        [c.r, c.g, c.b].map(|v| (v * 255.).round() as u8)
    }
    #[test]
    fn ends_are_the_colours_themselves() {
        assert_eq!(bytes(mix(hex(0x22426F), hex(0xFFFFFF), 0.)), [0x22, 0x42, 0x6F]);
        assert_eq!(bytes(mix(hex(0x22426F), hex(0xFFFFFF), 1.)), [0xFF; 3]);
    }
    /// Half of black and white in oklab is #636363. In plain RGB it would be #808080.
    #[test]
    fn middle_is_taken_in_oklab() {
        assert_eq!(bytes(mix(hex(0x000000), hex(0xFFFFFF), 0.5)), [0x63; 3]);
    }
    #[test]
    fn faded_is_opacity_over_what_is_behind() {
        assert_eq!(bytes(faded(hex(0x000000), 0.5, hex(0xFFFFFF))), [0x80; 3]);
        assert_eq!(faded(CLEAR, 0.5, hex(0xFFFFFF)), CLEAR);
    }
    #[test]
    fn a_shadow_goes_to_nothing() {
        let hard = [shadow(3., 3., 0., 0., hex(0x15181E), false)];
        assert_eq!(blend_shadows(&hard, &[], 0.)[0].offset.x, px(3.));
        assert!(blend_shadows(&hard, &[], 1.).is_empty());
    }
}
