//! The views of the files, the records and the bars. The docs show the code between each two marks.
use super::demo::Demo;
use gpui::prelude::*;
use gpui::{AnyElement, Context, SharedString, Window, div, px};
use paradise_gpui::*;

// part: otp-field
struct Code {
    code: SharedString,
}
impl Render for Code {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().flex_col().gap(px(8.)).child("Code from the message").child(
            OtpField::new("code", "Code from the message")
                .value(self.code.clone())
                .split(3)
                .on_change(cx.listener(|this, code: &SharedString, _, cx| {
                    this.code = code.clone();
                    cx.notify();
                })),
        )
    }
}
// end
// part: file-item
fn files() -> AnyElement {
    div()
        .w(px(420.))
        .flex()
        .flex_col()
        .gap(px(8.))
        .child(FileItem::new("certificate", "mill-certificate.pdf").size(2_410_000).note("Heat 77A120").on_open(|_, _| {}))
        .child(FileItem::new("stock", "stock.xlsx").size(96_000).progress(0.62).on_remove(|_, _| {}))
        .child(FileItem::new("yard", "yard-from-above.jpg").size(48_000_000).error("Larger than 20 MB").on_remove(|_, _| {}))
        .into_any_element()
}
// end
// part: file-upload
fn upload() -> AnyElement {
    div()
        .w(px(420.))
        .child(
            FileUpload::new("papers")
                .accept(["pdf", "png", "jpg"])
                .max_size(5_000_000)
                .note("PDF or pictures, up to 5 MB")
                .on_files(|paths, _, _| println!("{paths:?}"))
                .on_refused(|refused, _, _| println!("{refused:?}")),
        )
        .into_any_element()
}
// end
// part: color-picker
struct Label {
    colour: SharedString,
}
impl Render for Label {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut picker = ColorPicker::new("label", self.colour.clone()).on_change(cx.listener(|this, hex: &SharedString, _, cx| {
            this.colour = hex.clone();
            cx.notify();
        }));
        for (hex, name) in [
            ("#c62828", "Red"),
            ("#ef6c00", "Orange"),
            ("#f9a825", "Yellow"),
            ("#2e7d32", "Green"),
            ("#00838f", "Teal"),
            ("#1565c0", "Blue"),
            ("#6a1b9a", "Purple"),
            ("#455a64", "Slate"),
        ] {
            picker = picker.swatch(hex, name);
        }
        div().w(px(288.)).child(picker)
    }
}
// end
// part: preview-card
fn peek() -> AnyElement {
    div()
        .flex()
        .gap(px(4.))
        .child("The order has 24 pieces of")
        .child(
            PreviewCard::new("flange", "weld neck flange")
                .child(div().font_weight(gpui::FontWeight::SEMIBOLD).child("Weld neck flange 4 in"))
                .child("312 in stock"),
        )
        .child("in it.")
        .into_any_element()
}
// end
// part: timeline
fn history() -> AnyElement {
    div()
        .w(px(340.))
        .child(
            Timeline::new()
                .item(
                    TimelineItem::new("Left the warehouse")
                        .icon(Icon::Truck)
                        .tone(TimelineTone::Primary)
                        .time("Today, 09:40")
                        .child("Truck 7, two pallets"),
                )
                .item(TimelineItem::new("Packed").icon(Icon::Folder).time("Today, 08:15"))
                .item(
                    TimelineItem::new("Order confirmed")
                        .icon(Icon::Check)
                        .tone(TimelineTone::Success)
                        .time("Yesterday, 16:02"),
                ),
        )
        .into_any_element()
}
// end
// part: tree
struct Places {
    open: Vec<SharedString>,
    at: SharedString,
}
impl Render for Places {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(300.)).child(
            Tree::new("places", "Places")
                .node(
                    TreeNode::new("one", "Warehouse 1")
                        .child(TreeNode::new("rack-a", "Rack A").note("310 t"))
                        .child(TreeNode::new("rack-b", "Rack B").note("560 t")),
                )
                .node(TreeNode::new("two", "Warehouse 2").child(TreeNode::new("valves", "Valves").note("180 t")))
                .node(TreeNode::new("yard", "Yard").note("890 t"))
                .open(self.open.clone())
                .chosen(self.at.clone())
                .on_open(cx.listener(|this, open: &Vec<SharedString>, _, cx| {
                    this.open = open.clone();
                    cx.notify();
                }))
                .on_choose(cx.listener(|this, id: &SharedString, _, cx| {
                    this.at = id.clone();
                    cx.notify();
                })),
        )
    }
}
// end
// part: meter
fn racks() -> AnyElement {
    div()
        .w(px(340.))
        .flex()
        .flex_col()
        .gap(px(16.))
        .child(Meter::new("a", "Rack A", 64.).tone(MeterTone::Success))
        .child(Meter::new("b", "Rack B", 91.).tone(MeterTone::Destructive))
        .child(Meter::new("gaskets", "Gaskets", 1240.).ends(0., 2000.).words("1,240 pieces"))
        .into_any_element()
}
// end
// part: heatmap
struct Year;
impl Render for Year {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let end = Date::new(2026, 11, 18);
        // A made up year: busy in spring, two weeks away in August, little on Sundays.
        let days = (0..371).map(|i| {
            let day = end.add_days(-i);
            let season = (day.month as f32 / 12. * std::f32::consts::TAU).sin();
            let noise = (day.number().wrapping_mul(2_654_435_761) >> 7).rem_euclid(9) as f32 - 4.;
            let away = day.month == 8 && (4..18).contains(&day.day);
            let sunday = if day.weekday() == 6 { 5. } else { 0. };
            let done = (5. + 4. * season + noise - sunday).round().max(if i < 9 { 2. } else { 0. });
            (day, if away { 0 } else { done as u32 })
        });
        div().w(px(960.)).child(Heatmap::new("read", "Pages read on each day", days, end).unit("page", "pages"))
    }
}
// end
// part: copy-button
fn copies() -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(px(12.))
        .child(CopyButton::new("number", "SO-1042").label("Copy the number"))
        .child(CopyButton::new("link", "https://example.com/orders/1042").words("Copy link"))
        .into_any_element()
}
// end
// part: theme-switcher
fn themes() -> AnyElement {
    div()
        .flex()
        .flex_col()
        .items_start()
        .gap(px(12.))
        .child(ThemeSwitcher::new("theme"))
        .child(ThemeSwitcher::new("theme-small").icons_only().small())
        .into_any_element()
}
// end
// part: user-menu
fn account() -> AnyElement {
    UserMenu::new("account", "Sample User")
        .email("user@example.com")
        .status(true)
        .place(Place::Below)
        .item(MenuItem::new("Profile"))
        .item(MenuItem::new("Settings"))
        .on_sign_out(|_, _| println!("signed out"))
        .into_any_element()
}
// end
// part: save-bar
struct Draft {
    state: SaveState,
}
impl Render for Draft {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (save, discard) = (cx.entity(), cx.entity());
        let set = |to: SaveState| {
            move |this: &mut Draft, cx: &mut Context<Draft>| {
                this.state = to;
                cx.notify();
            }
        };
        div().w(px(480.)).child(
            SaveBar::new(self.state)
                .on_save(move |_, cx| save.update(cx, set(SaveState::Saved)))
                .on_discard(move |_, cx| discard.update(cx, set(SaveState::Clean))),
        )
    }
}
// end
// part: bottom-bar
struct Phone {
    at: usize,
}
impl Render for Phone {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut bar = BottomBar::new("places");
        for (i, (name, icon)) in
            [("Home", Icon::Home), ("Tasks", Icon::Checks), ("Inbox", Icon::Bell), ("People", Icon::Users)].into_iter().enumerate()
        {
            let me = cx.entity();
            bar = bar.item(
                BottomBarItem::new(name, icon, move |_, cx| {
                    me.update(cx, |this: &mut Phone, cx| {
                        this.at = i;
                        cx.notify();
                    })
                })
                .active(self.at == i)
                .badge(if i == 2 { 3 } else { 0 }),
            );
        }
        div().w(px(360.)).child(bar)
    }
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::new("otp-field", (420., 130.), |_, _| Code { code: "482".into() }),
        Demo::still("file-item", (476., 240.), files),
        Demo::still("file-upload", (476., 210.), upload),
        Demo::new("color-picker", (344., 410.), |_, _| Label { colour: "#1565c0".into() }),
        Demo::still("preview-card", (460., 180.), peek),
        Demo::still("timeline", (396., 260.), history),
        Demo::new("tree", (356., 250.), |_, _| Places { open: vec!["one".into()], at: "rack-b".into() }),
        Demo::still("meter", (396., 190.), racks),
        Demo::new("heatmap", (1016., 260.), |_, _| Year),
        Demo::still("copy-button", (300., 95.), copies),
        Demo::still("theme-switcher", (360., 150.), themes),
        Demo::still("user-menu", (300., 320.), account),
        Demo::new("save-bar", (536., 120.), |_, _| Draft { state: SaveState::Unsaved }),
        Demo::new("bottom-bar", (416., 130.), |_, _| Phone { at: 0 }),
    ]
}
