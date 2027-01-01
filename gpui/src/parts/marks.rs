use crate::colour::{CLEAR, faded, mix};
use crate::feel::Feel;
use crate::skin::{Skin as _, focus_of, inside, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, Div, ElementId, FocusHandle, FontWeight, Pixels, SharedString, Window, div, px};
use gpui_base::transition;
use std::rc::Rc;

type Change = Rc<dyn Fn(&bool, &mut Window, &mut App)>;
const TICK: &[u8] = br#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5l10 -10"/></svg>"#;
const PARTLY: &[u8] = br#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l14 0"/></svg>"#;

/// Yes or no, for something that is saved later. You keep the value: `on_change` says what it should become.
#[derive(IntoElement)]
pub struct Checkbox {
    id: ElementId,
    on: bool,
    partly: bool,
    label: SharedString,
    silent: bool,
    disabled: bool,
    invalid: bool,
    on_change: Option<Change>,
}
impl Checkbox {
    /// The words stand behind the box, and pressing them ticks it too.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            on: false,
            partly: false,
            label: label.into(),
            silent: false,
            disabled: false,
            invalid: false,
            on_change: None,
        }
    }
    pub fn on(mut self, on: bool) -> Self {
        self.on = on;
        self
    }
    /// A line instead of a tick: some of what is under it is chosen.
    pub fn partly(mut self, partly: bool) -> Self {
        self.partly = partly;
        self
    }
    /// Without the words on the screen. They are still read aloud.
    pub fn hide_label(mut self) -> Self {
        self.silent = true;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn invalid(mut self, invalid: bool) -> Self {
        self.invalid = invalid;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Checkbox {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let feel = Feel::of(&self.id, !self.disabled, &t, window, cx);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let picture = if self.partly { PARTLY } else { TICK };
        let mark = Mark {
            id: &self.id,
            on: self.on || self.partly,
            disabled: self.disabled,
            invalid: self.invalid,
            corner: t.shape.r_check,
            ringed,
        }
        .draw(&feel, &t, window, cx, |colour, grown| {
            Icon::svg(picture).size(t.metrics.fs_control * 1.05 * grown).colour(colour).into_any_element()
        });
        let state = match (self.partly, self.on) {
            (true, _) => gpui_base::CheckboxState::Indeterminate,
            (_, true) => gpui_base::CheckboxState::Checked,
            _ => gpui_base::CheckboxState::Unchecked,
        };
        let to = !self.on;
        let one = gpui_base::Checkbox::new(self.id)
            .track_focus(&focus)
            .state(state)
            .disabled(self.disabled)
            .accessibility_label(self.label.clone())
            .when_some(self.on_change, |d, then| d.on_change(move |_, _, window, cx| then(&to, window, cx)));
        feel.wire(words(one, mark, self.label, self.silent, self.disabled, &t))
    }
}

/// One of a [`RadioGroup`].
pub struct Radio {
    value: SharedString,
    label: SharedString,
    note: Option<SharedString>,
    disabled: bool,
}
impl Radio {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self { value: value.into(), label: label.into(), note: None, disabled: false }
    }
    /// A quiet line under the words.
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}
type Choose = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;

/// One of a few, all of them in sight. The arrow keys go from one to the next. For more than five take a [`crate::Select`].
#[derive(IntoElement)]
pub struct RadioGroup {
    id: ElementId,
    label: SharedString,
    chosen: Option<SharedString>,
    radios: Vec<Radio>,
    across: bool,
    on_change: Option<Choose>,
}
impl RadioGroup {
    /// `label` says what the choice is about. It is read aloud and not shown.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), chosen: None, radios: vec![], across: false, on_change: None }
    }
    pub fn chosen(mut self, value: impl Into<SharedString>) -> Self {
        self.chosen = Some(value.into());
        self
    }
    pub fn radio(mut self, radio: Radio) -> Self {
        self.radios.push(radio);
        self
    }
    /// Beside each other instead of under each other.
    pub fn across(mut self) -> Self {
        self.across = true;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for RadioGroup {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let count = self.radios.len();
        let radios: Vec<_> = self
            .radios
            .into_iter()
            .enumerate()
            .map(|(i, one)| {
                let id: ElementId = (self.id.clone(), one.value.clone()).into();
                let on = self.chosen.as_ref() == Some(&one.value);
                let feel = Feel::of(&id, !one.disabled, &t, window, cx);
                let (focus, ringed): (FocusHandle, bool) = focus_of(&id, window, cx);
                let size = t.metrics.fs_control * 1.35;
                let mark = Mark { id: &id, on, disabled: one.disabled, invalid: false, corner: size / 2., ringed }.draw(
                    &feel,
                    &t,
                    window,
                    cx,
                    |colour, grown| div().size(size * 0.42 * grown).rounded_full().bg(colour).into_any_element(),
                );
                let (then, value) = (self.on_change.clone(), one.value);
                let radio = gpui_base::Radio::new(id)
                    .track_focus(&focus)
                    .checked(on)
                    .disabled(one.disabled)
                    .set_position(i + 1, count)
                    .accessibility_label(one.label.clone())
                    .on_change(move |_, _, window, cx| {
                        if let Some(then) = &then {
                            then(&value, window, cx)
                        }
                    });
                let Some(note) = one.note else {
                    return feel.wire(words(radio, mark, one.label, false, one.disabled, &t)).into_any_element();
                };
                let both = div()
                    .flex()
                    .flex_col()
                    .child(div().font_weight(FontWeight::MEDIUM).child(one.label))
                    .child(
                        div()
                            .text_size(t.metrics.fs_small)
                            .line_height(t.metrics.fs_small * 1.5)
                            .text_color(t.colours.muted_foreground)
                            .child(note),
                    );
                let both = if one.disabled { both.opacity(0.6) } else { both };
                feel.wire(beside(radio, one.disabled, &t).items_start().child(div().pt(px(1.)).child(mark)).child(both))
                    .into_any_element()
            })
            .collect();
        let axis = if self.across { gpui::Axis::Horizontal } else { gpui::Axis::Vertical };
        let group = gpui_base::RadioGroup::new(self.id).axis(axis).aria_label(self.label).flex().gap(px(10.));
        if self.across { group.flex_wrap().gap(px(20.)) } else { group.flex_col() }.children(radios)
    }
}

/// The small box or ring itself, with what stands in it when it is on.
struct Mark<'a> {
    id: &'a ElementId,
    on: bool,
    disabled: bool,
    invalid: bool,
    corner: Pixels,
    ringed: bool,
}
impl Mark<'_> {
    fn draw(
        self,
        feel: &Feel,
        t: &Theme,
        window: &mut Window,
        cx: &mut App,
        inner: impl FnOnce(gpui::Hsla, f32) -> AnyElement,
    ) -> Div {
        let (c, s) = (&t.colours, &t.shape);
        let to = if self.on { 1_f32 } else { 0. };
        let colour = transition((self.id.clone(), "colour"), to, t.fast(), window, cx);
        let come = if self.on { t.mark() } else { t.out() };
        let grown = transition((self.id.clone(), "grown"), to, come, window, cx);
        let off = |colour| if self.disabled { faded(colour, 0.5, c.card) } else { colour };
        let size = t.metrics.fs_control * 1.35;
        let sink = size * (0.05 * feel.press);
        let line = if self.invalid { c.destructive } else { mix(c.input, c.foreground, feel.hover) };
        div()
            .relative()
            .flex_none()
            .size(size)
            .child(
                div()
                    .absolute()
                    .inset(sink)
                    .flex()
                    .items_center()
                    .justify_center()
                    .rounded(self.corner)
                    .line(s.bw_control, off(mix(line, c.primary, colour)))
                    .bg(off(mix(c.card, c.primary, colour)))
                    .shadow(inside(&s.sh_well, s.bw_control))
                    .when(grown > 0.01, |d| {
                        let ink = mix(CLEAR, off(c.primary_foreground), grown.min(1.));
                        d.child(inner(ink, 0.55 + 0.45 * grown))
                    }),
            )
            .when(self.ringed, |d| d.child(ring(t, self.corner, px(2.))))
    }
}
fn beside<E: Styled + FluentBuilder>(one: E, disabled: bool, t: &Theme) -> E {
    one.flex()
        .gap(px(10.))
        .text_size(t.metrics.fs_control)
        .map(|d| if disabled { d.cursor_not_allowed() } else { d.cursor_pointer() })
}
fn words<E>(one: E, mark: Div, label: SharedString, silent: bool, disabled: bool, t: &Theme) -> E
where
    E: Styled + ParentElement + FluentBuilder,
{
    beside(one, disabled, t).items_center().child(mark).when(!silent, |d| {
        let words = div().font_weight(FontWeight::MEDIUM).child(label);
        d.child(if disabled { words.opacity(0.6) } else { words })
    })
}
