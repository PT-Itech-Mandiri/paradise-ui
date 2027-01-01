use crate::colour::{hex, shadow};
use crate::draw::drawing;
use crate::skin::{focus_of, ring};
use crate::{DialogState, Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, Entity, Focusable as _, FontWeight, Hsla, Pixels, SharedString, Window, black, div, px, rgba, white};
use gpui_base::motion::PresencePhase;
use gpui_base::{ElementExt as _, Presence};

/// The paint of the hood.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum ShutterTone {
    #[default]
    Navy,
    Red,
    Yellow,
    Steel,
}
/// A dialog as the rolling door of a warehouse. Keep a [`DialogState`] in your view and open it, as for a
/// [`crate::Dialog`]. The body is what you add as children.
#[derive(IntoElement)]
pub struct ShutterDialog {
    state: Entity<DialogState>,
    title: SharedString,
    text: Option<SharedString>,
    bay: SharedString,
    tone: ShutterTone,
    body: Vec<AnyElement>,
    footer: Vec<AnyElement>,
}
impl ShutterDialog {
    pub fn new(state: &Entity<DialogState>, title: impl Into<SharedString>) -> Self {
        Self {
            state: state.clone(),
            title: title.into(),
            text: None,
            bay: "BAY 04".into(),
            tone: ShutterTone::default(),
            body: vec![],
            footer: vec![],
        }
    }
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    /// The small stencil label on the hood.
    pub fn bay(mut self, bay: impl Into<SharedString>) -> Self {
        self.bay = bay.into();
        self
    }
    pub fn tone(mut self, tone: ShutterTone) -> Self {
        self.tone = tone;
        self
    }
    /// Buttons under it, the most important one last.
    pub fn footer(mut self, one: impl IntoElement) -> Self {
        self.footer.push(one.into_any_element());
        self
    }
}
impl ParentElement for ShutterDialog {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.body.extend(more);
    }
}
fn bolt() -> impl IntoElement {
    drawing(|pen| {
        pen.disc((6., 7.), 6., rgba(0x14102666).into());
        pen.disc((6., 6.), 6., hex(0xAEB2BA));
        pen.line(&[(3.2, 8.8), (8.8, 3.2)], 1.5, hex(0x6D6A86));
    })
    .flex_none()
    .w(px(12.))
    .h(px(13.))
}
impl RenderOnce for ShutterDialog {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let key = gpui::ElementId::from(("shutter", self.state.entity_id()));
        let open = self.state.read(cx).is_open();
        let focus = self.state.read(cx).focus_handle(cx);
        let come = if open { t.boxed() } else { t.out() };
        let at = Presence::new((key.clone(), "come"), open).transition(come).sample(window, cx);
        // The first control gets the keys, once it has been drawn.
        let fresh = window.use_keyed_state((key.clone(), "fresh"), cx, |_, _| false);
        let first = open && !*fresh.read(cx);
        fresh.update(cx, |f, _| *f = open);
        if !at.should_render() {
            return div().absolute().into_any_element();
        }
        let leaving = at.phase == PresencePhase::Exiting;
        let high = window.use_keyed_state((key.clone(), "high"), cx, |_, _| px(0.));
        let tall = *high.read(cx);
        // Back into its hood on the way out, out of it on the way in. The progress runs to nought when it leaves.
        let rolled = (1. - at.progress).clamp(0., 1.);
        let fade = if leaving { at.progress.min(1.) } else { (at.progress * 3.).min(1.) };
        let (paint, shade, ink): (u32, u32, Hsla) = match self.tone {
            ShutterTone::Navy => (0x22426F, 0x182D52, white()),
            ShutterTone::Red => (0xDC1920, 0x9B1533, white()),
            ShutterTone::Yellow => (0xF5C400, 0xBD8F10, hex(0x15181E)),
            ShutterTone::Steel => (0x8D939D, 0x6C6A80, white()),
        };
        let close = {
            let state = self.state.clone();
            move |window: &mut Window, cx: &mut App| state.update(cx, |d, cx| d.close(window, cx))
        };
        let (cross, also) = (close.clone(), close.clone());
        let id: gpui::ElementId = (key.clone(), "close").into();
        let (close_focus, close_ringed) = focus_of(&id, window, cx);
        let stripes = drawing(|pen| {
            let (w, h) = pen.size();
            pen.rect(0., 0., w, h, h / 2., hex(0xF5C400));
            for i in 0..5 {
                let x = i as f32 * 12. + 5.;
                pen.fill(&[(x, 0.), (x + 6., 0.), (x - 2., h), (x - 8., h)].map(|(x, y): (f32, f32)| (x.clamp(2., w - 2.), y)), hex(0x15181E));
            }
        })
        .flex_none()
        .w(px(56.))
        .h(px(12.));
        let hood = div()
            .relative()
            .flex()
            .flex_none()
            .items_center()
            .justify_between()
            .gap(px(12.))
            .px(px(20.))
            .py(px(12.))
            .rounded_t(px(16.))
            .bg(hex(paint))
            .text_color(ink)
            .shadow(vec![shadow(0., -4., 0., 0., hex(shade), true), shadow(0., 6., 0., 0., rgba(0x2C1E5238).into(), false)])
            .child(
                div().flex().items_center().gap(px(10.)).child(bolt()).child(
                    div()
                        .rounded(px(6.))
                        .bg(black().opacity(0.2))
                        .px(px(8.))
                        .py(px(2.))
                        .font_family(t.fonts.mono.clone())
                        .text_size(px(11.))
                        .font_weight(FontWeight::EXTRA_BOLD)
                        .child(self.bay.to_uppercase()),
                ),
            )
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(10.))
                    .child(stripes)
                    .child(
                        div()
                            .id(id)
                            .role(gpui::Role::Button)
                            .aria_label("Close shutter")
                            .relative()
                            .flex()
                            .items_center()
                            .justify_center()
                            .size(px(32.))
                            .rounded(px(8.))
                            .bg(black().opacity(0.2))
                            .hover(|d| d.bg(black().opacity(0.35)))
                            .cursor_pointer()
                            .track_focus(&close_focus.tab_stop(true))
                            .on_click(move |_, window, cx| cross(window, cx))
                            .child(Icon::X.size(px(18.)).colour(ink))
                            .when(close_ringed, |d| d.child(ring(&t, px(8.), px(2.)))),
                    )
                    .child(bolt()),
            );
        let (face, face_ink, slat, slat_line, groove, rail) = if t.dark {
            (0x222834, 0xF7F3EA, 0x2C3342, 0x343B49, 0x4B5160, 0x9AA0A8)
        } else {
            (0xFBF6EC, 0x15181E, 0xE7E1D4, 0xC7C0B2, 0x8B909A, 0x9AA0A8)
        };
        let slats = div()
            .relative()
            .flex_none()
            .h(px(20.))
            .bg(hex(slat))
            .border_b_2()
            .border_color(hex(slat_line))
            .children([4., 10., 16.].map(|y| {
                div().absolute().left_0().right_0().top(px(y)).h(px(2.)).bg(rgba(0x2C1E5224))
            }));
        let words = div()
            .flex()
            .flex_col()
            .gap(px(4.))
            .px(px(24.))
            .pt(px(20.))
            .pb(px(8.))
            .child(super::base::heading(&t, self.title.clone()).text_size(px(20.)).line_height(px(28.)))
            .children(self.text.clone().map(|text| {
                div().text_size(px(14.)).line_height(px(22.)).text_color(c.muted_foreground).child(text)
            }));
        let footer = (!self.footer.is_empty()).then(|| {
            div().flex().justify_end().gap(px(10.)).px(px(24.)).pt(px(12.)).pb(px(20.)).children(self.footer)
        });
        let measure = high.clone();
        let door = div()
            .flex()
            .flex_col()
            .flex_none()
            .relative()
            // Before the first drawing nobody knows how high it is.
            .top(if tall > px(0.) { -tall * rolled } else { px(0.) })
            .opacity(if tall > px(0.) { 1. } else { 0. })
            .on_prepaint(move |b, window, cx| {
                let moved = measure.update(cx, |h: &mut Pixels, _| std::mem::replace(h, b.size.height) != b.size.height);
                if moved {
                    window.request_animation_frame();
                }
            })
            .child(
                div()
                    .mx(px(8.))
                    .border_l(px(6.))
                    .border_r(px(6.))
                    .border_color(hex(groove))
                    .bg(hex(face))
                    .text_color(hex(face_ink))
                    .shadow(vec![shadow(0., 14., 34., 0., rgba(0x1C14384D).into(), false)])
                    .child(slats)
                    .child(words)
                    .when(!self.body.is_empty(), |d| {
                        d.child(
                            div()
                                .id("body")
                                .flex()
                                .flex_col()
                                .gap(px(12.))
                                .max_h(window.viewport_size().height * 0.5)
                                .overflow_y_scroll()
                                .px(px(24.))
                                .py(px(12.))
                                .children(self.body),
                        )
                    })
                    .children(footer),
            )
            .child(
                div()
                    .relative()
                    .mx(px(4.))
                    .h(px(24.))
                    .flex()
                    .items_center()
                    .justify_center()
                    .rounded_b(px(12.))
                    .bg(hex(rail))
                    .shadow(vec![
                        shadow(0., -4., 0., 0., hex(0x76748B), true),
                        shadow(0., 6., 14., 0., rgba(0x2C1E5240).into(), false),
                    ])
                    .child(div().w(px(64.)).h(px(10.)).rounded_full().bg(hex(0x3A3452))),
            );
        let view = window.viewport_size();
        let popup = div()
            .flex()
            .flex_col()
            .w(px(512.).min(view.width - px(32.)))
            .opacity(fade)
            .text_size(m.fs_control)
            .occlude()
            .on_mouse_down(gpui::MouseButton::Left, |_, _, cx| cx.stop_propagation())
            .child(hood)
            // What is above the edge of the hood is still rolled up in it. Room at the sides and below for the shadow.
            .child(div().overflow_hidden().mx(px(-40.)).px(px(40.)).mb(px(-48.)).pb(px(48.)).child(door))
            .when(first, |d| {
                let focus = focus.clone();
                d.on_prepaint(move |_, window, _| {
                    let focus = focus.clone();
                    window.on_next_frame(move |window, cx| {
                        if focus.is_focused(window) {
                            window.focus_next(cx);
                        }
                    })
                })
            });
        let room = div()
            .w(view.width)
            .h(view.height)
            .flex()
            .flex_col()
            .items_center()
            .justify_center()
            .on_mouse_down(gpui::MouseButton::Left, move |_, window, cx| also(window, cx))
            .child(popup);
        let backdrop = div().size_full().bg(Hsla::from(rgba(0x14121E80)).opacity(at.progress));
        gpui_base::Dialog::new(cx)
            .open(true)
            .focus_handle(focus)
            .stacked_layer(self.state.entity_id().as_u64() as usize, 0, true)
            .close_on_backdrop_press(true)
            .accessibility_label(self.title)
            .when_some(self.text, |d, text| d.accessibility_description(text))
            .on_close(move |_, window, cx| close(window, cx))
            .backdrop(backdrop)
            .popup(room)
            .into_any_element()
    }
}
