//! A wallpaper to choose: a pair of colours and the shape of a screen, shown on that screen, with its recipe to copy. The
//! wallpaper is one of Paradise Brand's mosaic patterns, drawn here in small.
use super::app_shell::{col, row};
use gpui::prelude::*;
use gpui::{Context, FontWeight, Image, ImageFormat, ObjectFit, Role, SharedString, Window, div, img, px, rgb};
use paradise_gpui::*;
use std::sync::Arc;

struct Pair {
    id: &'static str,
    label: &'static str,
    ground: u32,
    accent: u32,
    shape: u32,
    on: u32,
}
macro_rules! pair {
    ($id:literal, $label:literal, $ground:literal, $accent:literal, $shape:literal, $on:literal) => {
        Pair { id: $id, label: $label, ground: $ground, accent: $accent, shape: $shape, on: $on }
    };
}
const PAIRS: [Pair; 4] = [
    pair!("navyYellow", "Navy & Yellow", 0x22426f, 0xf5c400, 0x2e568d, 0xffffff),
    pair!("creamRed", "Cream & Red", 0xf3e9d6, 0xd8141c, 0xe6d7bc, 0x15181e),
    pair!("tealPaper", "Teal & Paper", 0x1f6f6c, 0xfbf6ec, 0x288480, 0xffffff),
    pair!("inkOrange", "Ink & Orange", 0x15181e, 0xf26a14, 0x242a35, 0xf7f3ea),
];
/// Id, name, size, kind.
const FORMATS: [(&str, &str, &str, &str); 3] = [
    ("desktop", "Desktop", "3440 × 1440", "PNG"),
    ("phone", "Phone", "1080 × 2340", "PNG"),
    ("live", "Live 8s", "1920 × 1080", "MP4"),
];
const TILES: [&str; 8] = [
    "M0 0h40v40A40 40 0 0 1 0 0z",
    "M40 40a40 40 0 0 1 40-40v40z",
    "M80 0h40a40 40 0 0 1-40 40z",
    "M0 40h40v40a40 40 0 0 1-40-40z",
    "M80 40h40v40H80z",
    "M40 80h40a40 40 0 0 1-40 40z",
    "M0 120a40 40 0 0 1 40-40v40z",
    "M80 80a40 40 0 0 1 40 40H80z",
];

fn picture(svg: String) -> Arc<Image> {
    Arc::new(Image::from_bytes(ImageFormat::Svg, svg.into_bytes()))
}
fn wallpaper(pair: &Pair, phone: bool) -> Arc<Image> {
    let (view, wide, high, dot) = if phone { ("20 0 60 120", 240, 480, 7) } else { ("0 0 120 72", 600, 360, 9) };
    let tiles: String = TILES
        .iter()
        .enumerate()
        .map(|(i, d)| {
            let fill = if i % 3 == 1 { pair.accent } else { pair.shape };
            format!(r##"<path d="{d}" fill="#{fill:06x}"/>"##)
        })
        .collect();
    picture(format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" width="{wide}" height="{high}" preserveAspectRatio="xMidYMid slice"><path d="M0 0h120v120H0z" fill="#{:06x}"/>{tiles}<circle cx="60" cy="60" r="{dot}" fill="#{:06x}"/></svg>"##,
        pair.ground, pair.on
    ))
}
/// The pipe shapes behind the screen.
fn behind(pair: &Pair) -> Arc<Image> {
    let (shape, ground, accent) = (pair.shape, pair.ground, pair.accent);
    picture(format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200" width="1080" height="600"><rect width="360" height="200" fill="#{ground:06x}"/><circle cx="54" cy="48" r="36" fill="#{shape:06x}"/><circle cx="54" cy="48" r="16" fill="#{ground:06x}"/><rect x="128" y="24" width="110" height="24" rx="12" fill="#{shape:06x}"/><rect x="164" y="12" width="16" height="48" rx="4" fill="#{accent:06x}" opacity="0.92"/><circle cx="298" cy="54" r="28" fill="#{accent:06x}" opacity="0.22"/><path d="M24 146h92a24 24 0 0 0 24-24V96" fill="none" stroke="#{shape:06x}" stroke-width="18" stroke-linecap="round"/><circle cx="204" cy="148" r="14" fill="#{accent:06x}"/></svg>"##
    ))
}
/// A disc in two colours, cut from corner to corner.
fn swatch(pair: &Pair) -> Arc<Image> {
    picture(format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="96" height="96"><circle cx="16" cy="16" r="16" fill="#{:06x}"/><path d="M27.3 4.7A16 16 0 0 1 4.7 27.3z" fill="#{:06x}"/></svg>"##,
        pair.ground, pair.accent
    ))
}

pub struct WallpaperCard {
    pair: &'static str,
    format: SharedString,
}
impl WallpaperCard {
    pub fn new(_: &mut Window, _: &mut Context<Self>) -> Self {
        Self { pair: "navyYellow", format: "desktop".into() }
    }
}
impl Render for WallpaperCard {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        let c = &t.colours;
        let pair = PAIRS.iter().find(|p| p.id == self.pair).unwrap_or(&PAIRS[0]);
        let (format, name, size, kind) =
            FORMATS.into_iter().find(|f| f.0 == self.format.as_ref()).unwrap_or(FORMATS[0]);
        let phone = format == "phone";
        let dark = rgb(0x15181e);
        let frame = |wide: f32, high: f32, border: f32, round: f32| {
            div()
                .relative()
                .w(px(wide))
                .h(px(high))
                .overflow_hidden()
                .rounded(px(round))
                .bg(dark)
                .p(px(border))
                .child(img(wallpaper(pair, phone)).size_full().object_fit(ObjectFit::Cover))
                .when(format == "live", |d| {
                    d.child(
                        div()
                            .absolute()
                            .right(px(8.))
                            .bottom(px(8.))
                            .size(px(20.))
                            .flex()
                            .items_center()
                            .justify_center()
                            .rounded_full()
                            .bg(dark)
                            .child(Icon::PlayerPlayFilled.size(px(12.)).colour(gpui::white())),
                    )
                })
        };
        // Both screens stand in the same room, so the card keeps its size.
        let screen = col(0.).w(px(176.)).h(px(176.)).flex_none().justify_end().items_center().map(|d| {
            if phone {
                d.child(frame(80., 156., 4., 16.))
            } else {
                d.child(frame(176., 108., 5., 8.))
                    .child(div().w(px(24.)).h(px(16.)).bg(dark))
                    .child(div().w(px(80.)).h(px(6.)).bg(dark))
            }
        });
        let words = col(4.)
            .relative()
            .pb(px(20.))
            .child(
                div().flex().child(
                    row(4.)
                        .px(px(10.))
                        .py(px(2.))
                        .rounded_full()
                        .bg(gpui::black().opacity(0.2))
                        .font_family(t.fonts.mono.clone())
                        .text_size(px(11.))
                        .font_weight(FontWeight::BOLD)
                        .whitespace_nowrap()
                        .child(format!("{size} · {kind}")),
                ),
            )
            .child(super::app_shell::title("Lobby Mosaic", 20., cx))
            .child(div().text_size(px(12.)).child(pair.label));
        let stage = div()
            .relative()
            .h(px(208.))
            .overflow_hidden()
            .rounded(t.shape.r_field)
            .text_color(rgb(pair.on))
            .child(img(behind(pair)).absolute().top_0().left_0().size_full().object_fit(ObjectFit::Cover))
            .child(
                div()
                    .absolute()
                    .top_0()
                    .left_0()
                    .size_full()
                    .flex()
                    .items_end()
                    .justify_between()
                    .px(px(24.))
                    .pt(px(20.))
                    .child(words)
                    .child(screen),
            );
        let colours = row(8.).children(PAIRS.iter().map(|p| {
            let chosen = p.id == pair.id;
            let id = p.id;
            div()
                .id(id)
                .role(Role::RadioButton)
                .aria_label(p.label)
                .aria_selected(chosen)
                .tab_index(0)
                .cursor_pointer()
                .size(px(36.))
                .p(px(2.))
                .rounded_full()
                .border_2()
                .border_color(if chosen { c.foreground } else { gpui::transparent_black() })
                .focus_visible(|d| d.border_color(c.ring))
                .child(img(swatch(p)).size_full())
                .on_click(cx.listener(move |this, _, _, cx| {
                    this.pair = id;
                    cx.notify();
                }))
        }));
        let mut formats = SegmentedControl::new("format", "Wallpaper format", self.format.clone()).small();
        for f in FORMATS {
            formats = formats.segment(Segment::new(f.0, f.1));
        }
        let formats = formats.on_change({
            let this = cx.entity();
            move |value, _, cx| {
                let value = value.clone();
                this.update(cx, |this, cx| {
                    this.format = value;
                    cx.notify();
                })
            }
        });
        let spec = format!("pattern:mosaic:{}", pair.id);
        let recipe = row(8.)
            .justify_between()
            .px(px(12.))
            .py(px(4.))
            .rounded(t.shape.r_field)
            .border_1()
            .border_color(c.border)
            .bg(c.muted)
            .font_family(t.fonts.mono.clone())
            .text_size(px(12.))
            .text_color(c.muted_foreground)
            .child(div().min_w_0().truncate().child(spec.clone()))
            .child(CopyButton::new("copy", spec).label("Copy the recipe").words("Copy").small());
        let saved = format!("{} ({size} {kind}) ready.", pair.label);
        let card = Card::new()
            .title("Brand Wallpaper Kit")
            .text("Pick a brand colour pair and screen shape, then save a crisp still or loop.")
            .action(Badge::new("8 s seamless loop").variant(BadgeVariant::Outline))
            .child(
                col(16.)
                    .child(stage)
                    .child(row(12.).flex_wrap().justify_between().child(colours).child(formats))
                    .child(recipe)
                    .child(Button::new("download", format!("Download {kind}")).icon(Icon::Download).full().on_click(
                        move |_, window, cx| {
                            toast(
                                Toast::new(format!("Saved {name} wallpaper")).text(saved.clone()).tone(Tone::Success),
                                window,
                                cx,
                            );
                        },
                    )),
            );
        div()
            .id("wallpaper")
            .size_full()
            .overflow_y_scroll()
            .p(px(16.))
            .bg(c.background)
            .text_color(c.foreground)
            .child(div().w_full().max_w(px(480.)).mx_auto().child(card))
    }
}
