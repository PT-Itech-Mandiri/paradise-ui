use super::base::figures;
use crate::{ButtonSize, CopyButton, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Pixels, Role, SharedString, Window, div, px};
use std::rc::Rc;

/// The ground of a line of a [`CodeBlock`] that wants a look.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum LineTone {
    Error,
    Warning,
    Success,
}
type Tone = Rc<dyn Fn(&str, usize) -> Option<LineTone>>;
/// The lines of a text, without the empty one after a last line break.
pub fn lines_of(text: &str) -> Vec<&str> {
    text.strip_suffix('\n').unwrap_or(text).split('\n').map(|l| l.strip_suffix('\r').unwrap_or(l)).collect()
}
/// Code or a log, line by line. The numbers are not copied with it. Long lines scroll, or break with the wrap key.
#[derive(IntoElement)]
pub struct CodeBlock {
    id: ElementId,
    label: SharedString,
    code: SharedString,
    numbers: bool,
    start: usize,
    tone: Option<Tone>,
    wrap: bool,
    max_height: Option<Pixels>,
    actions: Vec<AnyElement>,
}
impl CodeBlock {
    /// `label` is the name of the file or of the log.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, code: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            code: code.into(),
            numbers: true,
            start: 1,
            tone: None,
            wrap: false,
            max_height: None,
            actions: vec![],
        }
    }
    pub fn no_numbers(mut self) -> Self {
        self.numbers = false;
        self
    }
    /// The number of the first line.
    pub fn start(mut self, start: usize) -> Self {
        self.start = start;
        self
    }
    /// Says which lines get a ground, from the words of the line and its number.
    pub fn line_tone(mut self, tone: impl Fn(&str, usize) -> Option<LineTone> + 'static) -> Self {
        self.tone = Some(Rc::new(tone));
        self
    }
    /// Long lines break from the start.
    pub fn wrap(mut self) -> Self {
        self.wrap = true;
        self
    }
    /// Higher than this and it scrolls.
    pub fn max_height(mut self, high: Pixels) -> Self {
        self.max_height = Some(high);
        self
    }
    /// A button of your own, before wrap and copy.
    pub fn action(mut self, one: impl IntoElement) -> Self {
        self.actions.push(one.into_any_element());
        self
    }
}
impl RenderOnce for CodeBlock {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let first = self.wrap;
        let wrapped = window.use_keyed_state((self.id.clone(), "wrap"), cx, move |_, _| first);
        let wrap = *wrapped.read(cx);
        let lines = lines_of(&self.code);
        let digits = (self.start + lines.len() - 1).to_string().len();
        let column = px(digits as f32 * f32::from(m.fs_small) * 0.6 + 24.);
        let rows: Vec<_> = lines
            .iter()
            .enumerate()
            .map(|(i, line)| {
                let number = self.start + i;
                let ground = self.tone.as_ref().and_then(|tone| tone(line, number)).map(|tone| match tone {
                    LineTone::Error => c.destructive_soft,
                    LineTone::Warning => c.warning_soft,
                    LineTone::Success => c.success_soft,
                });
                // A tab is two wide, and an empty line keeps its height.
                let words = if line.is_empty() { " ".to_string() } else { line.replace('\t', "  ") };
                div()
                    .flex()
                    .flex_none()
                    .items_start()
                    .when_some(ground, |d, g| d.bg(g))
                    .when(self.numbers, |d| {
                        d.child(
                            figures(div())
                                .flex_none()
                                .w(column)
                                .pr(px(12.))
                                .text_right()
                                .text_color(c.muted_foreground)
                                .child(number.to_string()),
                        )
                    })
                    .child(
                        div()
                            .pr(px(12.))
                            .when(!self.numbers, |d| d.pl(px(12.)))
                            .map(|d| if wrap { d.flex_1().min_w_0() } else { d.flex_none().whitespace_nowrap() })
                            .child(SharedString::from(words)),
                    )
            })
            .collect();
        let turn = wrapped.clone();
        let wrap_key = IconButton::new((self.id.clone(), "wrap-key"), Icon::TextWrap, "Wrap long lines")
            .size(ButtonSize::Small)
            .on_click(move |_, _, cx| {
                turn.update(cx, |w, cx| {
                    *w = !*w;
                    cx.notify();
                })
            });
        let head = div()
            .flex()
            .items_center()
            .gap(px(4.))
            .py(px(4.))
            .pr(px(6.))
            .pl(px(12.))
            .border_b_1()
            .border_color(c.border)
            .text_size(m.fs_small)
            .font_weight(FontWeight::SEMIBOLD)
            .child(div().flex_1().min_w_0().truncate().child(self.label.clone()))
            .children(self.actions)
            .child(div().rounded(s.r_control).when(wrap, |d| d.bg(c.accent)).child(wrap_key))
            .child(CopyButton::new((self.id.clone(), "copy"), self.code.clone()).small());
        let body = div()
            .id((self.id.clone(), "lines"))
            .role(Role::Group)
            .aria_label(self.label)
            .flex()
            .items_start()
            .min_h_0()
            .when_some(self.max_height, |d, h| d.max_h(h))
            .overflow_scroll()
            .py(px(8.))
            .font_family(t.fonts.mono.clone())
            .text_size(m.fs_small)
            .line_height(m.fs_small * 1.625)
            .child(div().flex().flex_col().min_w_full().map(|d| if wrap { d.w_full() } else { d.flex_none() }).children(rows));
        div()
            .flex()
            .flex_col()
            .w_full()
            .min_w_0()
            .overflow_hidden()
            .rounded(s.r_field)
            .border_1()
            .border_color(c.edge)
            .bg(c.card)
            .text_color(c.card_foreground)
            .child(head)
            .child(body)
    }
}
#[cfg(test)]
mod tests {
    use super::lines_of;
    #[test]
    fn the_last_line_break_is_no_line() {
        assert_eq!(lines_of("a\r\nb\n"), ["a", "b"]);
        assert_eq!(lines_of("a\n\n"), ["a", ""]);
    }
}
