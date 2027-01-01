use super::base::{Then, pressable};
use crate::colour::CLEAR;
use crate::{ButtonSize, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px, relative};
use gpui_base::transition;
use std::rc::Rc;

/// 1,500 as "2 KB".
pub fn file_size(bytes: u64) -> String {
    match bytes {
        0..1000 => format!("{bytes} B"),
        1000..1_000_000 => format!("{} KB", (bytes + 500) / 1000),
        _ => format!("{:.1} MB", bytes as f64 / 1e6),
    }
}
/// The picture of a file and its colour, by the end of its name.
pub(super) fn kind(name: &str, t: &Theme) -> (Icon, gpui::Hsla) {
    let c = &t.colours;
    let end = name.rsplit_once('.').map_or(String::new(), |(_, end)| end.to_ascii_lowercase());
    match end.as_str() {
        "pdf" => (Icon::FileTypePdf, c.destructive),
        "xls" | "xlsx" | "csv" => (Icon::FileSpreadsheet, c.success),
        "png" | "jpg" | "jpeg" | "webp" | "gif" | "svg" => (Icon::Photo, c.info),
        "zip" | "rar" | "7z" => (Icon::FileZip, c.warning),
        "doc" | "docx" | "txt" | "md" => (Icon::FileText, c.info),
        _ => (Icon::File, c.muted_foreground),
    }
}
/// Files often differ at the end, so a long name is cut before it: the part that may be cut, and the part that stays.
pub(super) fn cut(name: &str) -> (&str, &str) {
    let count = name.chars().count();
    if count < 28 {
        return (name, "");
    }
    let at = name.char_indices().nth(count - 14).map_or(0, |(i, _)| i);
    name.split_at(at)
}
/// A file with its kind, size and how far it is.
#[derive(IntoElement)]
pub struct FileItem {
    id: ElementId,
    name: SharedString,
    size: Option<u64>,
    note: Option<SharedString>,
    progress: Option<f32>,
    error: Option<SharedString>,
    remove: Option<Then>,
    open: Option<Then>,
    action: Option<AnyElement>,
}
impl FileItem {
    pub fn new(id: impl Into<ElementId>, name: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            name: name.into(),
            size: None,
            note: None,
            progress: None,
            error: None,
            remove: None,
            open: None,
            action: None,
        }
    }
    /// In bytes.
    pub fn size(mut self, bytes: u64) -> Self {
        self.size = Some(bytes);
        self
    }
    /// Quiet words after the size.
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    /// From 0 to 1 while it is on its way. Below 1 a line shows how far.
    pub fn progress(mut self, progress: f32) -> Self {
        self.progress = Some(progress);
        self
    }
    pub fn error(mut self, error: impl Into<SharedString>) -> Self {
        self.error = Some(error.into());
        self
    }
    pub fn on_remove(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.remove = Some(Rc::new(then));
        self
    }
    /// A press on the name.
    pub fn on_open(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.open = Some(Rc::new(then));
        self
    }
    /// A button of your own before the cross.
    pub fn action(mut self, one: impl IntoElement) -> Self {
        self.action = Some(one.into_any_element());
        self
    }
}
impl RenderOnce for FileItem {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let (icon, tone) = kind(&self.name, &t);
        let busy = self.progress.filter(|p| *p < 1. && self.error.is_none()).map(|p| p.clamp(0., 1.));
        let size = self.size.map(file_size);
        let under = match (&self.error, busy) {
            (Some(error), _) => error.to_string(),
            (None, Some(p)) => {
                format!("{}% of {}", (p * 100.).round(), size.as_deref().unwrap_or("file"))
            }
            (None, None) => size.into_iter().chain(self.note.map(String::from)).collect::<Vec<_>>().join(" · "),
        };
        let (start, end) = cut(&self.name);
        let name = div()
            .flex()
            .min_w_0()
            .child(div().truncate().child(SharedString::from(start.to_string())))
            .child(div().flex_none().whitespace_nowrap().child(SharedString::from(end.to_string())));
        let name = match self.open {
            Some(then) => {
                let (button, ringed) =
                    pressable(&(self.id.clone(), "open").into(), self.name.clone(), false, Some(then), window, cx);
                button
                    .min_w_0()
                    .line_height(m.fs_control * 1.375)
                    .hover(|d| d.underline())
                    .when(ringed, |d| d.underline())
                    .child(name)
                    .into_any_element()
            }
            None => name.into_any_element(),
        };
        let bar = busy.map(|p| {
            let at = transition((self.id.clone(), "progress"), p, t.boxed(), window, cx);
            div()
                .absolute()
                .left(px(8.))
                .right(px(8.))
                .bottom_0()
                .h(px(2.))
                .bg(c.muted)
                .child(div().h_full().w(relative(at.clamp(0., 1.))).bg(c.primary))
        });
        let remove = self.remove.map(|then| {
            IconButton::new((self.id.clone(), "remove"), Icon::X, format!("Remove {}", self.name))
                .size(ButtonSize::Small)
                .on_click(move |_, window, cx| then(window, cx))
        });
        div()
            .id(self.id.clone())
            .role(Role::Group)
            .aria_label(self.name.clone())
            .relative()
            .flex()
            .items_center()
            .gap(px(12.))
            .w_full()
            .min_w_0()
            .px(px(12.))
            .py(px(8.))
            .rounded(s.r_field)
            .border_1()
            .border_color(if self.error.is_some() { c.destructive } else { c.edge })
            .bg(if c.card.a > 0. { c.card } else { CLEAR })
            .text_size(m.fs_control)
            .child(icon.size(px(28.)).colour(tone))
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .items_start()
                    .line_height(m.fs_control * 1.375)
                    .child(div().flex().max_w_full().font_weight(FontWeight::SEMIBOLD).child(name))
                    .child(
                        div()
                            .max_w_full()
                            .text_size(m.fs_small)
                            .line_height(m.fs_small * 1.375)
                            .text_color(if self.error.is_some() { c.destructive } else { c.muted_foreground })
                            .child(under),
                    ),
            )
            .children(self.action)
            .children(remove)
            .children(bar)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn sizes_and_long_names() {
        assert_eq!((file_size(999), file_size(1500), file_size(2_340_000)), ("999 B".into(), "2 KB".into(), "2.3 MB".into()));
        assert_eq!(cut("short.pdf"), ("short.pdf", ""));
        let (a, b) = cut("certificate-of-the-mill-heat-48213.pdf");
        assert_eq!((a, b), ("certificate-of-the-mill-", "heat-48213.pdf"));
    }
}
