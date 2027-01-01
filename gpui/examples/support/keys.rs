//! The views of the keys. The docs show the code between each two marks.
use super::demo::Demo;
use gpui::prelude::*;
use gpui::{App, Context, SharedString, Task, Window, div, px};
use paradise_gpui::*;
use std::time::Duration;

/// Work that takes a while and goes well.
fn later(ms: u64, cx: &mut App) -> Task<bool> {
    let wait = cx.background_executor().timer(Duration::from_millis(ms));
    cx.background_executor().spawn(async move {
        wait.await;
        true
    })
}

// part: push-button
struct Quote;
impl Render for Quote {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .items_end()
            .gap(px(20.))
            .child(
                PushButton::new("send", "Send the quotation")
                    .size(PushSize::Large)
                    .icon(Icon::Send)
                    .work(|_, cx| later(1600, cx)),
            )
            .child(PushButton::new("keep", "Keep it").tone(CapTone::Navy))
            .child(PushButton::new("cancel", "Cancel").tone(CapTone::Cream).size(PushSize::Small))
    }
}
// end
// part: hold-button
pub struct Removal {
    pub deleted: usize,
}
impl Render for Removal {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let me = cx.entity();
        div().child(HoldButton::new("delete", "Hold to delete").done("Deleted").on_confirm(move |_, cx| {
            me.update(cx, |this, cx| {
                this.deleted += 1;
                cx.notify();
            })
        }))
    }
}
// end
// part: guard-button
struct Cancelling;
impl Render for Cancelling {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().child(GuardButton::new("cancel-order", "Cancel order SO-1042").work(|_, cx| later(900, cx)))
    }
}
// end
// part: key-bank
pub struct Shown {
    pub show: Vec<SharedString>,
}
impl Render for Shown {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let bank = [("open", "Open"), ("ready", "Ready"), ("sent", "Sent"), ("all", "All")]
            .into_iter()
            .fold(KeyBank::new("show", "Show orders"), |bank, (value, label)| bank.key(BankKey::new(value, label)));
        div().flex().child(bank.value(self.show.clone()).on_change(cx.listener(
            |this, show: &Vec<SharedString>, _, cx| {
                this.show = show.clone();
                cx.notify();
            },
        )))
    }
}
// end
// part: magnetic-pill
const TAGS: [&str; 4] = ["Seamless", "SCH 80", "API 5L", "Bevelled"];
pub struct Filtered {
    pub on: [bool; 4],
}
impl Render for Filtered {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().gap(px(10.)).children(TAGS.into_iter().enumerate().map(|(i, tag)| {
            let me = cx.entity();
            MagneticPill::new(tag, tag).selected(self.on[i]).on_click(move |_, cx| {
                me.update(cx, |this, cx| {
                    this.on[i] = !this.on[i];
                    cx.notify();
                })
            })
        }))
    }
}
// end
// part: press-checkbox
pub struct Enclosed {
    pub certificate: bool,
    pub list: bool,
}
impl Render for Enclosed {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .items_start()
            .gap(px(4.))
            .child(PressCheckbox::new("certificate", "Mill certificate").on(self.certificate).on_change(cx.listener(
                |this, on: &bool, _, cx| {
                    this.certificate = *on;
                    cx.notify();
                },
            )))
            .child(PressCheckbox::new("list", "Packing list").on(self.list).on_change(cx.listener(|this, on: &bool, _, cx| {
                this.list = *on;
                cx.notify();
            })))
    }
}
// end
// part: rocker-switch
pub struct Mains {
    pub line: bool,
    pub night: bool,
}
impl Render for Mains {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .gap(px(32.))
            .child(
                RockerSwitch::new("line", "Cutting line 2")
                    .hint("Feeds the saw and the beveller")
                    .on(self.line)
                    .on_change(cx.listener(|this, on: &bool, _, cx| {
                        this.line = *on;
                        cx.notify();
                    })),
            )
            .child(
                RockerSwitch::new("night", "Night shift")
                    .hint("From 22.00 to 06.00")
                    .tone(CapTone::Red)
                    .on(self.night)
                    .on_change(cx.listener(|this, on: &bool, _, cx| {
                        this.night = *on;
                        cx.notify();
                    })),
            )
    }
}
// end
// part: toggle-switch-3d
pub struct Pumps {
    pub pump: bool,
    pub alarm: bool,
}
impl Render for Pumps {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .items_start()
            .gap(px(16.))
            .child(ToggleSwitch3D::new("pump", "Main line pump").on(self.pump).on_change(cx.listener(
                |this, on: &bool, _, cx| {
                    this.pump = *on;
                    cx.notify();
                },
            )))
            .child(ToggleSwitch3D::new("alarm", "Yard alarm").tone(CapTone::Red).on(self.alarm).on_change(cx.listener(
                |this, on: &bool, _, cx| {
                    this.alarm = *on;
                    cx.notify();
                },
            )))
    }
}
// end
// part: sound-key
pub struct Loud {
    pub volume: Volume,
}
impl Render for Loud {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(SoundKey::new("sound").volume(self.volume).on_change(cx.listener(
            |this, volume: &Volume, _, cx| {
                this.volume = *volume;
                cx.notify();
            },
        )))
    }
}
// end
// part: download-morph-button
struct Certificate;
impl Render for Certificate {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(DownloadMorphButton::new("cert", "Download mill cert"))
    }
}
// end
// part: slide-unlock
pub struct Release {
    pub released: usize,
}
impl Render for Release {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let me = cx.entity();
        div()
            .w(px(340.))
            .flex()
            .flex_col()
            .items_center()
            .gap(px(8.))
            .child(SlideUnlock::new("release", "Slide to release order").done("Released").on_unlock(move |_, cx| {
                me.update(cx, |this, cx| {
                    this.released += 1;
                    cx.notify();
                })
            }))
            .child(div().text_size(px(12.)).child(format!("{} released", self.released)))
    }
}
// end
// part: pull-cord
struct Prices;
impl Render for Prices {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(
            PullCord::new("prices", "Fetch new prices").note("Last fetched 08:40").on_pull(|_, cx| later(1400, cx)),
        )
    }
}
// end
// part: spring-tabs
pub struct Stock {
    pub group: SharedString,
}
impl Render for Stock {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(
            SpringTabs::new("stock", "Inventory groups")
                .tab(SpringTab::new("pipes", "Pipes").badge("24"))
                .tab(SpringTab::new("flanges", "Flanges").badge("12"))
                .tab(SpringTab::new("valves", "Valves").badge("8"))
                .value(self.group.clone())
                .on_change(cx.listener(|this, group: &SharedString, _, cx| {
                    this.group = group.clone();
                    cx.notify();
                })),
        )
    }
}
// end
// part: throttle-lever
pub struct Urgency {
    pub priority: SharedString,
}
impl Render for Urgency {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(
            ThrottleLever::new("priority", "Priority")
                .step("later", "Can wait")
                .step("normal", "Normal")
                .step("soon", "Soon")
                .step("now", "Now")
                .value(self.priority.clone())
                .on_change(cx.listener(|this, priority: &SharedString, _, cx| {
                    this.priority = priority.clone();
                    cx.notify();
                })),
        )
    }
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::new("push-button", (520., 124.), |_, _| Quote),
        Demo::new("hold-button", (256., 112.), |_, _| Removal { deleted: 0 }),
        Demo::new("guard-button", (288., 200.), |_, _| Cancelling),
        Demo::new("key-bank", (396., 112.), |_, _| Shown { show: vec!["open".into()] }),
        Demo::new("magnetic-pill", (520., 104.), |_, _| Filtered { on: [true, true, false, false] }),
        Demo::new("press-checkbox", (260., 156.), |_, _| Enclosed { certificate: true, list: false }),
        Demo::new("rocker-switch", (576., 168.), |_, _| Mains { line: true, night: false }),
        Demo::new("toggle-switch-3d", (300., 168.), |_, _| Pumps { pump: true, alarm: false }),
        Demo::new("sound-key", (336., 116.), |_, _| Loud { volume: Volume::Normal }),
        Demo::new("download-morph-button", (300., 112.), |_, _| Certificate),
        Demo::new("slide-unlock", (396., 140.), |_, _| Release { released: 0 }),
        Demo::new("pull-cord", (300., 232.), |_, _| Prices),
        Demo::new("spring-tabs", (420., 108.), |_, _| Stock { group: "pipes".into() }),
        Demo::new("throttle-lever", (220., 300.), |_, _| Urgency { priority: "normal".into() }),
    ]
}
