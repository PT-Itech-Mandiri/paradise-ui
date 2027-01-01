//! Signing in, in two steps: the password and then a code of six numbers. Nothing is sent anywhere; put your own check in
//! `send`. This one stands on its own, with no app shell round it.
use super::app_shell::{col, go, quiet, row};
use gpui::prelude::*;
use gpui::{Context, Entity, FontWeight, SharedString, Window, div, px, relative, rgb};
use paradise_gpui::*;
use std::time::Duration;

#[derive(Clone, Copy, PartialEq)]
enum Step {
    Password,
    Code,
}

pub struct SignIn {
    step: Step,
    mail: Entity<InputState>,
    password: Entity<InputState>,
    seen: bool,
    stay: bool,
    code: SharedString,
    busy: bool,
    wrong_mail: Option<&'static str>,
    wrong_password: Option<&'static str>,
    wrong_code: Option<&'static str>,
}

impl SignIn {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let mail =
            cx.new(|cx| InputState::new(window, cx).placeholder("name@example.com").default_value("mira@example.com"));
        let password = cx.new(|cx| InputState::new(window, cx).masked(true).default_value("not a real one"));
        Self {
            step: Step::Password,
            mail,
            password,
            seen: false,
            stay: true,
            code: SharedString::default(),
            busy: false,
            wrong_mail: None,
            wrong_password: None,
            wrong_code: None,
        }
    }
    /// Checks what is there, waits as a server would and goes on.
    fn send(&mut self, cx: &mut Context<Self>) {
        match self.step {
            Step::Password => {
                let mail = self.mail.read(cx).value().to_string();
                self.wrong_mail = if mail.trim().is_empty() {
                    Some("Your mail address is missing")
                } else if !mail.split_once('@').is_some_and(|(a, b)| !a.is_empty() && b.contains('.')) {
                    Some("That is not a mail address")
                } else {
                    None
                };
                let short = self.password.read(cx).value().chars().count() < 8;
                self.wrong_password = short.then_some("At least 8 signs");
            }
            Step::Code => self.wrong_code = (self.code.chars().count() < 6).then_some("Six numbers, please"),
        }
        if self.busy || self.wrong_mail.or(self.wrong_password).or(self.wrong_code).is_some() {
            cx.notify();
            return;
        }
        self.busy = true;
        cx.notify();
        cx.spawn(async move |this, cx| {
            cx.background_executor().timer(Duration::from_millis(700)).await;
            this.update(cx, |this, cx| {
                this.busy = false;
                cx.notify();
                match this.step {
                    Step::Password => this.step = Step::Code,
                    // The window is not at hand here, so the next turn of the app goes to the page.
                    Step::Code => cx.defer(|cx| {
                        if let Some(window) = cx.active_window() {
                            window.update(cx, |_, window, cx| go("dashboard", window, cx)).ok();
                        }
                    }),
                }
            })
            .ok();
        })
        .detach();
    }

    fn password_step(&self, cx: &mut Context<Self>) -> gpui::Div {
        let muted = Theme::of(cx).colours.muted_foreground;
        let eye = IconButton::new(
            "seen",
            if self.seen { eye_off() } else { Icon::Eye },
            if self.seen { "Hide the password" } else { "Show the password" },
        )
        .size(ButtonSize::Small)
        .on_click(cx.listener(|this, _, window, cx| {
            this.seen = !this.seen;
            let seen = this.seen;
            this.password.update(cx, |s, cx| s.set_masked(!seen, window, cx));
            cx.notify();
        }));
        col(20.)
            .child(heading("Sign in", "Welcome back to the yard.", cx))
            .child(
                Field::new("mail").label("Mail").error(self.wrong_mail).child(
                    InputGroup::new(&self.mail)
                        .label("Mail")
                        .start(mail_icon().colour(muted))
                        .invalid(self.wrong_mail.is_some()),
                ),
            )
            .child(
                col(6.)
                    .child(
                        row(8.)
                            .justify_between()
                            .child(div().font_weight(FontWeight::SEMIBOLD).child("Password"))
                            .child(Link::new("forgotten", "Forgotten?").on_click(|_, _| {})),
                    )
                    .child(
                        Field::new("password").error(self.wrong_password).child(
                            InputGroup::new(&self.password)
                                .label("Password")
                                .start(lock_icon().colour(muted))
                                .end(eye)
                                .invalid(self.wrong_password.is_some()),
                        ),
                    ),
            )
            .child(Checkbox::new("stay", "Stay signed in on this computer").on(self.stay).on_change(cx.listener(
                |this, on: &bool, _, cx| {
                    this.stay = *on;
                    cx.notify();
                },
            )))
            .child(
                Button::new("sign-in", "Sign in")
                    .size(ButtonSize::Large)
                    .full()
                    .loading(self.busy)
                    .on_click(cx.listener(|this, _, _, cx| this.send(cx))),
            )
            .child(Separator::new().label("or"))
            .child(
                Button::new("link", "Send me a link")
                    .variant(ButtonVariant::Outline)
                    .size(ButtonSize::Large)
                    .full()
                    .icon(mail_icon())
                    .on_click(|_, window, cx| {
                        toast(Toast::new("A link is on its way").tone(Tone::Success), window, cx);
                    }),
            )
    }

    fn code_step(&self, cx: &mut Context<Self>) -> gpui::Div {
        let mail = self.mail.read(cx).value().to_string();
        let code = OtpField::new("code", "Code")
            .split(3)
            .value(self.code.clone())
            .invalid(self.wrong_code.is_some())
            .on_change(cx.listener(|this, code: &SharedString, _, cx| {
                this.code = code.clone();
                this.wrong_code = None;
                cx.notify();
            }))
            .on_complete({
                let this = cx.entity();
                move |code, _, cx| {
                    let code = code.clone();
                    this.update(cx, |this, cx| {
                        this.code = code;
                        this.send(cx);
                    });
                }
            });
        col(20.)
            .child(heading("Your code", format!("We sent six numbers to {mail}."), cx))
            .child(
                Field::new("code-field")
                    .label("Code")
                    .help("It works for ten minutes.")
                    .error(self.wrong_code)
                    .child(code),
            )
            .child(
                Button::new("go-on", "Go on")
                    .size(ButtonSize::Large)
                    .full()
                    .loading(self.busy)
                    .on_click(cx.listener(|this, _, _, cx| this.send(cx))),
            )
            .child(
                Button::new("back", "Another address")
                    .variant(ButtonVariant::Ghost)
                    .full()
                    .icon(Icon::ChevronLeft)
                    .on_click(cx.listener(|this, _, _, cx| {
                        this.step = Step::Password;
                        this.wrong_code = None;
                        cx.notify();
                    })),
            )
    }
}

fn heading(words: &'static str, under: impl Into<SharedString>, cx: &gpui::App) -> gpui::Div {
    col(4.).child(super::app_shell::title(words, 30., cx)).child(quiet(under, cx))
}
/// An icon of your own, as one line of a path.
fn stroke(path: &str) -> Icon {
    let svg = format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="{path}"/></svg>"##
    );
    Icon::svg(svg.into_bytes())
}
fn mail_icon() -> Icon {
    stroke("M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l9 6 9-6")
}
fn lock_icon() -> Icon {
    stroke("M5 13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM8 11V7a4 4 0 1 1 8 0v4")
}
fn eye_off() -> Icon {
    stroke(
        "M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.4 5.4A9 9 0 0 1 12 5c4 0 7.3 2.3 10 7-.7 1.2-1.4 2.2-2.2 3M6.6 6.6C5 7.8 3.5 9.6 2 12c2.7 4.7 6 7 10 7 1.5 0 2.9-.3 4.2-1",
    )
}

impl Render for SignIn {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let width = window.viewport_size().width;
        let (beside, narrow) = (width >= px(1000.), width < px(600.));
        let to = |page: &'static str| move |window: &mut Window, cx: &mut gpui::App| go(page, window, cx);
        let card = |title: &str, text: &str, icon: Icon, page| {
            NavCard::new(title.to_string(), text.to_string(), to(page)).icon(icon)
        };
        let menu = NavigationMenu::new("site")
            .panel(
                "Goods",
                [
                    card("Flanges", "Weld neck, slip on, blind", Icon::svg(glyphs::FLANGE.outline), "product"),
                    card("Valves", "Gate, ball, butterfly", Icon::svg(glyphs::VALVE.outline), "product"),
                ],
            )
            .panel(
                "Service",
                [
                    card("Delivery", "Our trucks, six days a week", Icon::Truck, "orders"),
                    card("Storage", "We keep it until you need it", Icon::svg(glyphs::WAREHOUSE.outline), "orders"),
                ],
            )
            .when(!narrow, |menu| menu.link("Help", false, to("sign-in")));
        let header = row(16.)
            .child(
                row(8.)
                    .font_weight(FontWeight::BOLD)
                    .child(Glyph::new(glyphs::PIPESTACK).filled(true).size(px(28.)).colour(c.primary))
                    .when(!narrow, |d| d.child("Example Pipe Co.")),
            )
            .child(div().flex_1())
            .child(menu);
        let step = match self.step {
            Step::Password => self.password_step(cx),
            Step::Code => self.code_step(cx),
        };
        let form = div()
            .flex()
            .flex_col()
            .h_full()
            .min_w_0()
            .px(px(if narrow { 20. } else { 40. }))
            .py(px(16.))
            .child(header)
            .child(
                div()
                    .id("sign-in-form")
                    .flex_1()
                    .flex()
                    .flex_col()
                    .justify_center()
                    .items_center()
                    .overflow_y_scroll()
                    .child(div().w_full().max_w(px(384.)).py(px(40.)).child(step)),
            );
        // The yard: a yellow wall with the drawing of a line on a panel, so it reads in the light and in the dark.
        let aside =
            div()
                .relative()
                .overflow_hidden()
                .h_full()
                .bg(rgb(0xf5c400))
                .child(div().absolute().top(px(-110.)).right(px(-110.)).child(
                    Glyph::new(glyphs::FLANGE).size(px(440.)).colour(gpui::Hsla::from(rgb(0x15181e)).opacity(0.08)),
                ))
                .child(div().absolute().bottom_0().left_0().right_0().h(relative(0.24)).bg(rgb(0xdfb200)))
                .child(
                    div().absolute().bottom(relative(0.13)).left_0().right_0().flex().justify_center().child(
                        div()
                            .w(relative(0.72))
                            .max_w(px(576.))
                            .flex()
                            .justify_center()
                            .p(px(24.))
                            .rounded(m.fs_small)
                            .bg(c.card)
                            .child(Drawing::new(DrawingName::Line).height(px(220.))),
                    ),
                );
        div()
            .flex()
            .size_full()
            .bg(c.card)
            .text_color(c.card_foreground)
            .child(div().h_full().min_w_0().flex_1().child(form))
            .when(beside, |d| d.child(div().h_full().w(relative(0.512)).flex_none().child(aside)))
    }
}
