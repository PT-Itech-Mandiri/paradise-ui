//! The views of the dials. The docs show the code between each two marks.
use super::demo::Demo;
use gpui::prelude::*;
use gpui::{Context, Entity, Window, div, px};
use paradise_gpui::*;

// part: ball-valve
pub struct Valve {
    pub open: bool,
}
impl Render for Valve {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(
            BallValve::new("valve", "Send stock to the shop")
                .hint("Paused", "Running")
                .open(self.open)
                .on_change(cx.listener(|this, open, _, cx| {
                    this.open = *open;
                    cx.notify();
                })),
        )
    }
}
// end
// part: bolt-ring
pub struct Packed {
    pub orders: usize,
}
impl Render for Packed {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(px(16.))
            .child(BoltRing::new("packed", "Orders packed").value(self.orders, 8).done("All packed"))
            .child(
                div()
                    .flex()
                    .gap(px(8.))
                    .child(Button::new("less", "One less").variant(ButtonVariant::Outline).on_click(cx.listener(
                        |this, _, _, cx| {
                            this.orders = this.orders.saturating_sub(1);
                            cx.notify();
                        },
                    )))
                    .child(Button::new("next", "Next order").variant(ButtonVariant::Secondary).on_click(cx.listener(
                        |this, _, _, cx| {
                            this.orders = (this.orders + 1).min(8);
                            cx.notify();
                        },
                    ))),
            )
    }
}
// end
// part: breaker-panel
pub struct Jobs {
    pub all: bool,
    pub list: Vec<Breaker>,
}
impl Jobs {
    pub fn new() -> Self {
        Self {
            all: true,
            list: vec![
                Breaker::new("prices", "Price list").note("Every hour").on(true),
                Breaker::new("bank", "Bank statements").on(true).tripped("password changed"),
                Breaker::new("mail", "Morning report").note("Mondays to Fridays, 07:00"),
            ],
        }
    }
}
impl Render for Jobs {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut panel = BreakerPanel::new("jobs", "Automatic jobs")
            .main(self.all, "All jobs", "Off for a stocktake", cx.listener(|this, on, _, cx| {
                this.all = *on;
                cx.notify();
            }))
            .on_change({
                let me = cx.entity();
                move |id, on, _, cx| {
                    me.update(cx, |this: &mut Jobs, cx| {
                        for one in this.list.iter_mut().filter(|b| &b.id == id) {
                            (one.on, one.tripped) = (on, None);
                        }
                        cx.notify();
                    })
                }
            });
        for one in &self.list {
            panel = panel.breaker(one.clone());
        }
        div().w(px(440.)).child(panel)
    }
}
// end
// part: bubble-slider
pub struct Discount {
    pub percent: f32,
}
impl Render for Discount {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(384.)).pt(px(32.)).child(
            BubbleSlider::new("discount", "Discount")
                .value(self.percent)
                .words(|v| format!("{v} %").into())
                .on_change(cx.listener(|this, percent, _, cx| {
                    this.percent = *percent;
                    cx.notify();
                })),
        )
    }
}
// end
// part: code-lock
pub struct Release {
    pub released: bool,
}
impl Render for Release {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let me = cx.entity();
        div().flex().child(
            CodeLock::new("payment", "Type 2468 to release the payment")
                // Ask your server here: never keep the code in the app.
                .check(|code, _, _| code == "2468")
                .right("Released")
                .on_open(move |_, cx| {
                    me.update(cx, |this: &mut Release, cx| {
                        this.released = true;
                        cx.notify();
                    })
                }),
        )
    }
}
// end
// part: drum-picker
pub struct Delivery {
    pub at: Vec<usize>,
}
impl Render for Delivery {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(
            DrumPicker::new("delivery", "Delivery")
                .column(DrumColumn::new("Day", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]).wide())
                .column(DrumColumn::new("Hour", (0..24).map(|h| format!("{h:02}"))))
                .column(DrumColumn::new("Minute", ["00", "15", "30", "45"]))
                .value(self.at.clone())
                .on_change(cx.listener(|this, at: &Vec<usize>, _, cx| {
                    this.at = at.clone();
                    cx.notify();
                })),
        )
    }
}
// end
// part: pressure-gauge
pub struct Line {
    pub bar: f32,
}
impl Render for Line {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(PressureGauge::new("line", "Line pressure").value(self.bar).on_change(cx.listener(
            |this, bar, _, cx| {
                this.bar = *bar;
                cx.notify();
            },
        )))
    }
}
// end
// part: range-faders
pub struct Price {
    pub range: (f32, f32),
}
impl Render for Price {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(448.)).child(
            RangeFaders::new("price", "Unit price")
                .ends(0., 2000.)
                .step(100.)
                .value(self.range.0, self.range.1)
                .counts([2., 5., 9., 14., 22., 31., 27., 24., 18., 15., 11., 8., 6., 4., 3., 2., 2., 1., 1., 1.])
                .names("Lowest", "Highest")
                .words(|n| format!("${n}").into())
                .on_change(cx.listener(|this, range, _, cx| {
                    this.range = *range;
                    cx.notify();
                })),
        )
    }
}
// end
// part: ratchet-dial
pub struct Valved {
    pub bar: f32,
}
impl Render for Valved {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(
            RatchetDial::new("pressure", "Pressure").value(self.bar).ends(0., 12.).unit("bar").on_change(cx.listener(
                |this, bar, _, cx| {
                    this.bar = *bar;
                    cx.notify();
                },
            )),
        )
    }
}
// end
// part: roll-stepper
pub struct Pipes {
    pub count: u32,
}
impl Render for Pipes {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(RollStepper::new("pipes", "pipes").value(self.count).on_change(cx.listener(
            |this, count, _, cx| {
                this.count = *count;
                cx.notify();
            },
        )))
    }
}
// end
// part: rotary-knob
pub struct Stock {
    pub days: f32,
}
impl Render for Stock {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().flex().child(
            RotaryKnob::new("stock", "Safety stock")
                .value(self.days)
                .ends(0., 30.)
                .marks(7)
                .words(|n| format!("{n} days").into())
                .on_change(cx.listener(|this, days, _, cx| {
                    this.days = *days;
                    cx.notify();
                })),
        )
    }
}
// end
// part: stepper
pub struct Checkout {
    pub at: usize,
}
impl Render for Checkout {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let at = self.at;
        let go = |to: usize| {
            cx.listener(move |this: &mut Checkout, _: &gpui::ClickEvent, _, cx| {
                this.at = to;
                cx.notify();
            })
        };
        let (back, next) = (go(at.saturating_sub(1)), go((at + 1).min(3)));
        div()
            .flex()
            .flex_col()
            .w(px(576.))
            .gap(px(24.))
            .child(
                Stepper::new("checkout")
                    .step("Goods")
                    .step("Delivery")
                    .step("Payment")
                    .current(at)
                    .on_step(cx.listener(|this, to, _, cx| {
                        this.at = *to;
                        cx.notify();
                    })),
            )
            .child(
                div()
                    .flex()
                    .justify_between()
                    .child(
                        Button::new("back", "Back")
                            .variant(ButtonVariant::Outline)
                            .disabled(at == 0)
                            .on_click(move |e, window, cx| back(e, window, cx)),
                    )
                    .child(
                        Button::new("next", if at >= 2 { "Order" } else { "Next" })
                            .disabled(at == 3)
                            .on_click(move |e, window, cx| next(e, window, cx)),
                    ),
            )
    }
}
// end
// part: list-row
pub struct Today {
    pub late: bool,
    pub opened: &'static str,
}
impl Render for Today {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let open = |number: &'static str| {
            let me = cx.entity();
            move |_: &mut Window, cx: &mut gpui::App| {
                me.update(cx, |this: &mut Today, cx| {
                    this.opened = number;
                    cx.notify();
                })
            }
        };
        let (first, second) = (open("SO-1042"), open("SO-1043"));
        div().w(px(448.)).child(
            Card::new().child(
                Rows::new("orders", "Orders of today")
                    .child(
                        ListRow::new("1042", "SO-1042")
                            .text("Acme Refinery")
                            .leading(Icon::Box.size(px(22.)))
                            .trailing(Badge::new("On the road").dot().variant(BadgeVariant::Info))
                            .on_click(first),
                    )
                    .child(
                        ListRow::new("1043", "SO-1043")
                            .text("Northwind Pipes, 12 valves of 2 inch and the bolts that go with them")
                            .leading(Icon::Alert.size(px(22.)))
                            .trailing("3 days")
                            .on_click(second),
                    )
                    .child(
                        ListRow::new("late", "Tell me when one is late")
                            .text("At eight in the morning")
                            .leading(Icon::CircleCheck.size(px(22.)))
                            .switch(self.late, cx.listener(|this, on, _, cx| {
                                this.late = *on;
                                cx.notify();
                            })),
                    ),
            ),
        )
    }
}
// end
// part: top-bar
pub fn page() -> gpui::AnyElement {
    div()
        .w(px(640.))
        .child(
            TopBar::new()
                .child(Breadcrumb::new("crumbs").link("Home", |_, _| {}).page("Orders"))
                .space()
                .child(IconButton::new("search", Icon::Search, "Search"))
                .child(Avatar::new("Mira Gasket").size(AvatarSize::Small)),
        )
        .child(
            div().p(px(20.)).child(
                PageHeader::new("Orders")
                    .note("87 since October")
                    .child(Button::new("export", "Export").variant(ButtonVariant::Outline).icon(Icon::Download)),
            ),
        )
        .into_any_element()
}
// end
// part: shutter-dialog
pub struct Gate {
    pub door: Entity<DialogState>,
}
impl Gate {
    pub fn new(cx: &mut Context<Self>) -> Self {
        Self { door: cx.new(DialogState::new) }
    }
}
impl Render for Gate {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let door = self.door.clone();
        let shut = |id: &'static str, words: &'static str, how: ButtonVariant| {
            let door = door.clone();
            Button::new(id, words)
                .variant(how)
                .on_click(move |_, window, cx| door.update(cx, |d, cx| d.close(window, cx)))
        };
        let open = self.door.clone();
        div()
            .flex()
            .child(
                Button::new("open", "Open bay shutter")
                    .on_click(cx.listener(move |_, _, window, cx| open.update(cx, |d, cx| d.open(window, cx)))),
            )
            .child(
                ShutterDialog::new(&self.door, "Dispatch gate clearance")
                    .text("Confirm that the mill certificate and packing list are strapped to bundle 14 before lifting the shutter.")
                    .child(div().child("Truck B 9421 KPA is parked at west bay with 18 seamless joints loaded."))
                    .footer(shut("hold", "Hold", ButtonVariant::Outline))
                    .footer(shut("clear", "Clear bay", ButtonVariant::Primary)),
            )
    }
}
// end
// part: dock
pub struct Places {
    pub at: usize,
}
impl Render for Places {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let names = ["Home", "Notes", "Plans", "Books", "Photos", "Search", "Team"];
        let icons =
            [Icon::Home, Icon::FileText, Icon::Calendar, Icon::Folder, Icon::Photo, Icon::Search, Icon::Users];
        let mut dock = Dock::new("places", "Places").current(self.at).on_pick(cx.listener(|this, at, _, cx| {
            this.at = *at;
            cx.notify();
        }));
        for (name, icon) in names.into_iter().zip(icons) {
            dock = dock.item(name, icon);
        }
        div().flex().flex_col().items_center().pt(px(56.)).gap(px(24.)).child(dock).child(format!("You are at {}", names[self.at]))
    }
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::new("ball-valve", (320., 300.), |_, _| Valve { open: true }),
        Demo::new("bolt-ring", (320., 300.), |_, _| Packed { orders: 5 }),
        Demo::new("breaker-panel", (488., 340.), |_, _| Jobs::new()),
        Demo::new("bubble-slider", (432., 150.), |_, _| Discount { percent: 35. }),
        Demo::new("code-lock", (260., 260.), |_, _| Release { released: false }),
        Demo::new("drum-picker", (372., 250.), |_, _| Delivery { at: vec![2, 9, 2] }),
        Demo::new("pressure-gauge", (240., 240.), |_, _| Line { bar: 7.5 }),
        Demo::new("range-faders", (496., 250.), |_, _| Price { range: (300., 1200.) }),
        Demo::new("ratchet-dial", (224., 224.), |_, _| Valved { bar: 6. }),
        Demo::new("roll-stepper", (320., 110.), |_, _| Pipes { count: 36 }),
        Demo::new("rotary-knob", (224., 276.), |_, _| Stock { days: 14. }),
        Demo::new("stepper", (624., 160.), |_, _| Checkout { at: 1 }),
        Demo::new("list-row", (496., 270.), |_, _| Today { late: true, opened: "" }),
        Demo::still("top-bar", (680., 220.), page),
        Demo::new("shutter-dialog", (620., 460.), |_, cx| Gate::new(cx)),
        Demo::new("dock", (480., 200.), |_, _| Places { at: 0 }),
    ]
}
