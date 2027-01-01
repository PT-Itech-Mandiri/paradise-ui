use super::base::Then;
use super::file_item::file_size;
use crate::{Button, ButtonSize, ButtonVariant, Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, ImageSource, ObjectFit, Role, SharedString, Window, div, img, px};
use std::rc::Rc;

/// What a file is, as far as a preview cares.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FileKind {
    Image,
    Video,
    Audio,
    Pdf,
    Text,
    Other,
}
/// By the end of the name.
pub fn file_kind(name: &str) -> FileKind {
    let end = name.rsplit_once('.').map_or(String::new(), |(_, end)| end.to_ascii_lowercase());
    match end.as_str() {
        "png" | "jpg" | "jpeg" | "webp" | "gif" | "svg" | "bmp" => FileKind::Image,
        "mp4" | "webm" | "mov" | "m4v" | "ogv" => FileKind::Video,
        "mp3" | "wav" | "ogg" | "m4a" | "aac" | "flac" => FileKind::Audio,
        "pdf" => FileKind::Pdf,
        "txt" | "md" | "csv" | "tsv" | "json" | "log" | "xml" | "yaml" | "yml" | "ini" | "toml" => FileKind::Text,
        _ => FileKind::Other,
    }
}
/// Characters shown. More of a text would only slow the window.
const MOST: usize = 100_000;
/// Shows a file where it is: a picture or a text. There is no player and no reader of PDF in GPUI, so for those and the rest
/// it says so and offers the file.
#[derive(IntoElement)]
pub struct FilePreview {
    id: ElementId,
    name: SharedString,
    size: Option<u64>,
    image: Option<ImageSource>,
    text: Option<SharedString>,
    download: Option<Then>,
}
impl FilePreview {
    pub fn new(id: impl Into<ElementId>, name: impl Into<SharedString>) -> Self {
        Self { id: id.into(), name: name.into(), size: None, image: None, text: None, download: None }
    }
    /// In bytes.
    pub fn size(mut self, bytes: u64) -> Self {
        self.size = Some(bytes);
        self
    }
    /// The picture, for a picture file.
    pub fn image(mut self, source: impl Into<ImageSource>) -> Self {
        self.image = Some(source.into());
        self
    }
    /// The words, for a text file.
    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }
    /// A button that hands out the file.
    pub fn on_download(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.download = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for FilePreview {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let download = |place: &'static str| {
            self.download.clone().map(|then| {
                Button::new((self.id.clone(), place), "Download")
                    .variant(ButtonVariant::Outline)
                    .size(ButtonSize::Small)
                    .icon(Icon::Download)
                    .on_click(move |_, window, cx| then(window, cx))
            })
        };
        let fallback = |why: &'static str| {
            div()
                .flex()
                .flex_col()
                .items_center()
                .gap(px(12.))
                .p(px(24.))
                .text_color(c.muted_foreground)
                .child(why)
                .children(download("fallback"))
                .into_any_element()
        };
        let body = match (file_kind(&self.name), self.image.clone(), self.text.clone()) {
            (FileKind::Image, Some(source), _) => div()
                .flex()
                .justify_center()
                .bg(c.muted)
                .child(img(source).w_full().h(px(320.)).object_fit(ObjectFit::Contain))
                .into_any_element(),
            (FileKind::Text, _, Some(words)) => {
                let cut = words.char_indices().nth(MOST).map(|(i, _)| i);
                let shown: SharedString = match cut {
                    Some(at) => words[..at].to_string().into(),
                    None => words,
                };
                div()
                    .child(
                        div()
                            .id((self.id.clone(), "words"))
                            .max_h(px(384.))
                            .overflow_y_scroll()
                            .p(px(12.))
                            .font_family(t.fonts.mono.clone())
                            .text_size(m.fs_small)
                            .line_height(m.fs_small * 1.625)
                            .child(shown),
                    )
                    .when(cut.is_some(), |d| {
                        d.child(
                            div()
                                .px(px(12.))
                                .py(px(8.))
                                .text_size(m.fs_small)
                                .text_color(c.muted_foreground)
                                .child("Only the beginning is shown."),
                        )
                    })
                    .into_any_element()
            }
            (FileKind::Image | FileKind::Text, ..) => fallback("This file could not be shown."),
            _ => fallback("There is no preview for this kind of file."),
        };
        let head = div()
            .flex()
            .items_center()
            .gap(px(12.))
            .px(px(12.))
            .py(px(8.))
            .border_b_1()
            .border_color(c.border)
            .child(div().flex_1().min_w_0().truncate().font_weight(FontWeight::SEMIBOLD).child(self.name.clone()))
            .children(self.size.map(|b| div().text_size(m.fs_small).text_color(c.muted_foreground).child(file_size(b))))
            .children(download("head"));
        div()
            .id(self.id.clone())
            .role(Role::Group)
            .aria_label(self.name.clone())
            .flex()
            .flex_col()
            .w_full()
            .min_w_0()
            .overflow_hidden()
            .rounded(s.r_box)
            .border_1()
            .border_color(c.edge)
            .bg(c.card)
            .text_color(c.card_foreground)
            .text_size(m.fs_control)
            .child(head)
            .child(body)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn the_name_says_the_kind() {
        assert_eq!(file_kind("a.PDF"), FileKind::Pdf);
        assert_eq!(file_kind("a.tar.gz"), FileKind::Other);
        assert_eq!(file_kind("shot.jpeg"), FileKind::Image);
        assert_eq!(file_kind("notes"), FileKind::Other);
    }
}
