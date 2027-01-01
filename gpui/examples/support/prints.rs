//! Small prints in the manner of old matchbox labels, for the views of the showpieces. The web draws them in SVG, and so
//! does this. Put your own in their place.
use gpui::prelude::*;
use gpui::{Image, ImageFormat, ObjectFit, Pixels, Size, div, img, px};
use paradise_gpui::ShowCard;
use std::sync::{Arc, LazyLock};

/// Id, name, colour behind everything, and what is drawn on a sheet of 226 by 262.
const PRINTS: &[(&str, &str, u32, &str)] = &[
    ("lighthouse", "Lighthouse", 0x25395F, r##"<circle cx="170" cy="60" r="26" fill="#E8AA32"/><path d="M96 210L104 90H122L130 210Z" fill="#F7ECD8"/><path d="M101 130H125L127 160H99Z" fill="#CF3F2E"/><path d="M100 90H126L113 66Z" fill="#CF3F2E"/><path fill="#2B7672" d="M-80 200q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0V270H-60Z"/><path fill="#1D5653" d="M-100 228q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0V270H-60Z"/>"##),
    ("lemon", "Lemon", 0xE8AA32, r##"<ellipse cx="113" cy="136" rx="72" ry="54" fill="#F3CE4E"/><path d="M186 136q14-4 12-14-16 0-14 12Z" fill="#E8AA32"/><path d="M108 84q10-42 56-40-6 40-56 40Z" fill="#54774A"/><circle cx="88" cy="122" r="5" fill="#F7ECD8"/><circle cx="104" cy="108" r="4" fill="#F7ECD8"/>"##),
    ("moon", "Night moon", 0x182643, r##"<circle cx="108" cy="120" r="62" fill="#F7ECD8"/><circle cx="136" cy="102" r="56" fill="#182643"/><path d="M52 50Q52 62 64 62Q52 62 52 74Q52 62 40 62Q52 62 52 50Z" fill="#F7ECD8"/><path d="M180 45Q180 54 189 54Q180 54 180 63Q180 54 171 54Q180 54 180 45Z" fill="#F7ECD8"/><path d="M172 176Q172 190 186 190Q172 190 172 204Q172 190 158 190Q172 190 172 176Z" fill="#E8AA32"/><path d="M60 189Q60 196 67 196Q60 196 60 203Q60 196 53 196Q60 196 60 189Z" fill="#F7ECD8"/>"##),
    ("whale", "Blue whale", 0x1D5653, r##"<path d="M40 150q10-66 92-60 54 6 54 52l28-26q8 22-6 32 14 10 6 30l-30-20q-30 40-92 30-50-8-52-38Z" fill="#25395F"/><circle cx="80" cy="130" r="6" fill="#F7ECD8"/><path d="M92 82q-8-30-30-34 22-6 32 14 6-22 30-20-24 12-24 40Z" fill="#9CC5C9"/><path fill="#2B7672" d="M-72 206q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0V270H-60Z"/><path fill="#9CC5C9" d="M-90 232q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0V270H-60Z"/>"##),
    ("tulip", "Red tulip", 0xA52C22, r##"<path d="M78 70l18 30 17-40 17 40 18-30q8 66-35 78-43-12-35-78Z" fill="#EBAE9B"/><path d="M109 146h8v76h-8Z" fill="#54774A"/><path d="M110 208q-46-6-46-52 40 4 46 52Z" fill="#34512F"/><path d="M116 200q44-4 46-48-38 2-46 48Z" fill="#54774A"/>"##),
    ("comet", "Comet", 0x25395F, r##"<path d="M30 206L150 74l18 18Z" fill="#E8AA32"/><path d="M54 228L164 94l8 10Z" fill="#EBAE9B"/><circle cx="164" cy="82" r="30" fill="#F7ECD8"/><path d="M58 49Q58 60 69 60Q58 60 58 71Q58 60 47 60Q58 60 58 49Z" fill="#F7ECD8"/><path d="M190 161Q190 170 199 170Q190 170 190 179Q190 170 181 170Q190 170 190 161Z" fill="#F7ECD8"/><path d="M108 33Q108 40 115 40Q108 40 108 47Q108 40 101 40Q108 40 108 33Z" fill="#F7ECD8"/>"##),
    ("snail", "Snail", 0x54774A, r##"<circle cx="126" cy="132" r="58" fill="#E8AA32"/><circle cx="126" cy="132" r="40" fill="#A52C22"/><circle cx="126" cy="132" r="22" fill="#E8AA32"/><circle cx="126" cy="132" r="8" fill="#A52C22"/><path d="M40 190q8-60 36-54l4 40h110q14 12-4 22H52Z" fill="#F7ECD8"/><circle cx="60" cy="128" r="6" fill="#F7ECD8"/><circle cx="84" cy="126" r="6" fill="#F7ECD8"/><path fill="#34512F" d="M-72 214q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0V270H-60Z"/>"##),
    ("owl", "Night owl", 0x182643, r##"<circle cx="180" cy="48" r="20" fill="#F7ECD8"/><ellipse cx="108" cy="140" rx="56" ry="68" fill="#A52C22"/><path d="M56 96l8-40 30 22ZM160 96l-8-40-30 22Z" fill="#A52C22"/><circle cx="84" cy="118" r="24" fill="#F7ECD8"/><circle cx="132" cy="118" r="24" fill="#F7ECD8"/><circle cx="84" cy="118" r="10" fill="#23222B"/><circle cx="132" cy="118" r="10" fill="#23222B"/><path d="M98 138h20l-10 20Z" fill="#E8AA32"/><path d="M30 206h166v10H30Z" fill="#34512F"/>"##),
    ("crab", "Shore crab", 0x9CC5C9, r##"<ellipse cx="113" cy="150" rx="56" ry="40" fill="#CF3F2E"/><circle cx="48" cy="98" r="24" fill="#CF3F2E"/><circle cx="178" cy="98" r="24" fill="#CF3F2E"/><path d="M48 98l-6-30 26 14ZM178 98l6-30-26 14Z" fill="#9CC5C9"/><circle cx="94" cy="126" r="8" fill="#F7ECD8"/><circle cx="132" cy="126" r="8" fill="#F7ECD8"/><circle cx="94" cy="126" r="4" fill="#23222B"/><circle cx="132" cy="126" r="4" fill="#23222B"/><path d="M62 176l-26 26 10 6 26-24ZM164 176l26 26-10 6-26-24Z" fill="#A52C22"/><path fill="#F7ECD8" d="M-72 214q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0V270H-60Z"/>"##),
    ("kite", "Kite", 0x9CC5C9, r##"<path d="M122 40l52 58-52 78-52-78Z" fill="#CF3F2E"/><path d="M122 40v136l-52-78Z" fill="#E8AA32"/><path d="M122 176q-30 20 0 34t-26 38l-6-4q32-16 4-32t18-40Z" fill="#23222B"/><circle cx="58" cy="62" r="20" fill="#F7ECD8"/><circle cx="82" cy="66" r="16" fill="#F7ECD8"/>"##),
    ("boat", "Sailing boat", 0xEBAE9B, r##"<circle cx="170" cy="60" r="30" fill="#E8AA32"/><path d="M108 46v112H46Z" fill="#F7ECD8"/><path d="M118 70v88h54Z" fill="#CF3F2E"/><path d="M34 166h156l-26 36H62Z" fill="#25395F"/><path fill="#2B7672" d="M-80 198q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0V270H-60Z"/><path fill="#1D5653" d="M-100 228q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0q20.0 -30.0 40 0t40 0V270H-60Z"/>"##),
    ("mushroom", "Mushroom", 0x34512F, r##"<path d="M42 128q4-70 71-70t71 70Z" fill="#CF3F2E"/><circle cx="86" cy="96" r="10" fill="#F7ECD8"/><circle cx="130" cy="82" r="8" fill="#F7ECD8"/><circle cx="150" cy="112" r="11" fill="#F7ECD8"/><path d="M92 128h42l10 70q-30 14-62 0Z" fill="#F7ECD8"/><path fill="#54774A" d="M-72 212q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0q18.0 -27.0 36 0t36 0V270H-60Z"/>"##),
];
fn sheet(ground: Option<u32>, body: &str) -> Arc<Image> {
    let back = ground.map_or(String::new(), |g| format!(r##"<rect x="-60" y="-60" width="346" height="382" fill="#{g:06x}"/>"##));
    let svg = format!(r#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 226 262" preserveAspectRatio="xMidYMid slice">{back}{body}</svg>"#);
    Arc::new(Image::from_bytes(ImageFormat::Svg, svg.into_bytes()))
}
static ART: LazyLock<Vec<Arc<Image>>> = LazyLock::new(|| PRINTS.iter().map(|p| sheet(Some(p.2), p.3)).collect());
static FRONT: LazyLock<Vec<Arc<Image>>> = LazyLock::new(|| PRINTS.iter().map(|p| sheet(None, p.3)).collect());
fn place(id: &str) -> usize {
    PRINTS.iter().position(|p| p.0 == id).unwrap_or(0)
}
pub fn name(id: &str) -> &'static str {
    PRINTS[place(id)].1
}
pub fn ground(id: &str) -> gpui::Hsla {
    gpui::rgb(PRINTS[place(id)].2).into()
}
/// The picture with its ground, or without it for a layer that moves over one.
pub fn art(id: &str, ground: bool) -> gpui::Img {
    let all = if ground { &ART } else { &FRONT };
    img(all[place(id)].clone()).object_fit(ObjectFit::Cover)
}
/// A label: the print in a cream frame with its name under it.
pub fn label(id: &str, size: Size<Pixels>, corner: Pixels) -> gpui::Div {
    let wide = f32::from(size.width);
    let edge = px((wide * 0.06).max(3.));
    div()
        .w(size.width)
        .h(size.height)
        .rounded(corner)
        .bg(gpui::rgb(0xF7ECD8))
        .text_color(gpui::rgb(0x23222B))
        .p(edge)
        .flex()
        .flex_col()
        .gap(edge / 2.)
        .child(div().flex_1().min_h_0().child(art(id, true).size_full().rounded(corner / 2.)))
        .child(
            div()
                .flex()
                .justify_center()
                .text_size(px((wide * 0.085).max(8.)))
                .line_height(px((wide * 0.11).max(10.)))
                .font_weight(gpui::FontWeight::EXTRA_BOLD)
                .child(name(id)),
        )
}
/// The back all twelve share: rings of paper round a red dot.
pub fn back(size: Size<Pixels>, corner: Pixels) -> gpui::Div {
    let wide = f32::from(size.width);
    let ring = |of: f32, colour: u32| {
        div().absolute().size(px(wide * of)).rounded_full().bg(gpui::rgb(colour))
    };
    div()
        .w(size.width)
        .h(size.height)
        .rounded(corner)
        .bg(gpui::rgb(0xF7ECD8))
        .p(px(wide * 0.05))
        .child(
            div()
                .relative()
                .size_full()
                .overflow_hidden()
                .rounded(corner / 2.)
                .bg(gpui::rgb(0x25395F))
                .flex()
                .items_center()
                .justify_center()
                .child(ring(0.74, 0x7FA6C9))
                .child(ring(0.56, 0x25395F))
                .child(ring(0.38, 0xF7ECD8))
                .child(ring(0.2, 0xC8402F)),
        )
}
pub fn cards(ids: &[&str]) -> Vec<ShowCard> {
    ids.iter()
        .map(|&id| {
            let id: &'static str = PRINTS[place(id)].0;
            ShowCard::new(id, name(id), move |size, corner| label(id, size, corner))
        })
        .collect()
}
