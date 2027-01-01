use super::file_item::file_size;
use crate::skin::{focus_of, ring};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, ExternalPaths, FontWeight, PathPromptOptions, SharedString, Window, div, px};
use std::path::PathBuf;
use std::rc::Rc;

type Files = Rc<dyn Fn(&Vec<PathBuf>, &mut Window, &mut App)>;
type Refused = Rc<dyn Fn(&Vec<(PathBuf, String)>, &mut Window, &mut App)>;

/// Drop files on it, or press it to choose them. It hands you their paths; show each with a [`crate::FileItem`].
#[derive(IntoElement)]
pub struct FileUpload {
    id: ElementId,
    title: SharedString,
    note: Option<SharedString>,
    accept: Vec<String>,
    max_size: Option<u64>,
    one: bool,
    disabled: bool,
    on_files: Option<Files>,
    on_refused: Option<Refused>,
}
impl FileUpload {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            title: "Drop files here, or choose them".into(),
            note: None,
            accept: vec![],
            max_size: None,
            one: false,
            disabled: false,
            on_files: None,
            on_refused: None,
        }
    }
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = title.into();
        self
    }
    /// A quiet line, such as what may be sent.
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    /// The ends of the names that are taken: `["pdf", "png"]`. Without it, everything.
    pub fn accept(mut self, ends: impl IntoIterator<Item = impl Into<String>>) -> Self {
        self.accept = ends.into_iter().map(|e| e.into().trim_start_matches('.').to_ascii_lowercase()).collect();
        self
    }
    /// In bytes.
    pub fn max_size(mut self, bytes: u64) -> Self {
        self.max_size = Some(bytes);
        self
    }
    /// One file only.
    pub fn one(mut self) -> Self {
        self.one = true;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_files(mut self, then: impl Fn(&Vec<PathBuf>, &mut Window, &mut App) + 'static) -> Self {
        self.on_files = Some(Rc::new(then));
        self
    }
    /// The ones that do not fit, each with why.
    pub fn on_refused(mut self, then: impl Fn(&Vec<(PathBuf, String)>, &mut Window, &mut App) + 'static) -> Self {
        self.on_refused = Some(Rc::new(then));
        self
    }
}
/// Which files fit, and why the others do not. `size` says how large one is.
fn sort(
    files: &[PathBuf],
    accept: &[String],
    max_size: Option<u64>,
    size: impl Fn(&PathBuf) -> u64,
) -> (Vec<PathBuf>, Vec<(PathBuf, String)>) {
    let (mut good, mut refused) = (vec![], vec![]);
    for file in files {
        let end = file.extension().map_or(String::new(), |e| e.to_string_lossy().to_ascii_lowercase());
        if !accept.is_empty() && !accept.contains(&end) {
            refused.push((file.clone(), format!("Only {}", accept.join(", "))));
        } else if let Some(max) = max_size.filter(|max| size(file) > *max) {
            refused.push((file.clone(), format!("Larger than {}", file_size(max))));
        } else {
            good.push(file.clone());
        }
    }
    (good, refused)
}
impl RenderOnce for FileUpload {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let (accept, max, one) = (self.accept, self.max_size, self.one);
        let (files, refused) = (self.on_files, self.on_refused);
        let take: Files = Rc::new(move |paths, window, cx| {
            let paths = if one { &paths[..paths.len().min(1)] } else { paths };
            let (good, bad) = sort(paths, &accept, max, |p| std::fs::metadata(p).map_or(0, |m| m.len()));
            if let Some(then) = files.as_ref().filter(|_| !good.is_empty()) {
                then(&good, window, cx)
            }
            if let Some(then) = refused.as_ref().filter(|_| !bad.is_empty()) {
                then(&bad, window, cx)
            }
        });
        let (pick, dropped) = (take.clone(), take);
        let corner = s.r_box.min(px(16.));
        let (over, link) = (c.accent, c.link);
        let many = !one;
        let label = self.title.clone();
        let button = gpui_base::Button::new(self.id)
            .track_focus(&focus)
            .accessibility_label(label)
            .disabled(self.disabled)
            .relative()
            .flex()
            .flex_col()
            .items_center()
            .gap(px(4.))
            .w_full()
            .px(px(20.))
            .py(px(24.))
            .rounded(corner)
            .border_2()
            .border_dashed()
            .border_color(c.input)
            .bg(c.card)
            .text_size(m.fs_control)
            .child(Icon::CloudUpload.size(px(32.)).colour(c.muted_foreground))
            .child(div().font_weight(FontWeight::SEMIBOLD).child(self.title))
            .children(self.note.map(|n| div().text_size(m.fs_small).text_color(c.muted_foreground).child(n)))
            .when(ringed, |d| d.child(ring(&t, corner, px(2.))));
        if self.disabled {
            return button.opacity(0.5).cursor_not_allowed().into_any_element();
        }
        button
            .cursor_pointer()
            .hover(move |d| d.bg(over).border_color(link))
            .drag_over::<ExternalPaths>(move |d, _, _, _| d.bg(over).border_color(link))
            .on_drop(move |paths: &ExternalPaths, window, cx| dropped(&paths.paths().to_vec(), window, cx))
            .on_click(move |_, window, cx| {
                let chosen = cx.prompt_for_paths(PathPromptOptions {
                    files: true,
                    directories: false,
                    multiple: many,
                    prompt: None,
                });
                let pick = pick.clone();
                window
                    .spawn(cx, async move |cx| {
                        if let Ok(Ok(Some(paths))) = chosen.await {
                            // A window that has closed meanwhile has nothing to be told.
                            cx.update(|window, cx| pick(&paths, window, cx)).ok();
                        }
                    })
                    .detach();
            })
            .into_any_element()
    }
}
#[cfg(test)]
mod tests {
    use super::sort;
    use std::path::PathBuf;
    #[test]
    fn what_does_not_fit_says_why() {
        let all = ["a.PDF", "b.exe", "big.pdf"].map(PathBuf::from);
        let (good, bad) = sort(&all, &["pdf".into()], Some(1000), |p| if p.starts_with("big.pdf") { 5000 } else { 10 });
        assert_eq!(good, [PathBuf::from("a.PDF")]);
        assert_eq!(bad.iter().map(|b| b.1.as_str()).collect::<Vec<_>>(), ["Only pdf", "Larger than 1 KB"]);
    }
}
