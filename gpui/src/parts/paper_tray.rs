use super::file_item::file_size;
use super::show_kit::housing;
use crate::motion::{hold, spring};
use crate::skin::{focus_of, ring};
use crate::{ButtonVariant, Icon, IconButton, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, ExternalPaths, FontWeight, PathPromptOptions, Role, SharedString, Window, div, px};
use std::path::{Path, PathBuf};
use std::rc::Rc;

/// A paper in the tray. `path` is there when it came from this computer.
#[derive(Clone, Debug, PartialEq)]
pub struct TrayFile {
    pub name: SharedString,
    pub size: u64,
    pub path: Option<PathBuf>,
}
impl TrayFile {
    pub fn new(name: impl Into<SharedString>, size: u64) -> Self {
        Self { name: name.into(), size, path: None }
    }
    fn of(path: &Path) -> Self {
        Self {
            name: path.file_name().map_or_else(|| "file".into(), |n| n.to_string_lossy().into_owned()).into(),
            size: std::fs::metadata(path).map_or(0, |m| m.len()),
            path: Some(path.into()),
        }
    }
    fn key(&self) -> SharedString {
        format!("{}:{}", self.name, self.size).into()
    }
}
type Give = Rc<dyn Fn(&Vec<TrayFile>, &mut Window, &mut App)>;

/// An in-tray for files. Hold them over it and its front leans open, let go and the sheets fall in, one on the other. A press
/// opens the usual window. The names stand under it, each with a way out. You keep the files.
#[derive(IntoElement)]
pub struct PaperTray {
    id: ElementId,
    label: SharedString,
    hint: SharedString,
    files: Vec<TrayFile>,
    accept: Vec<String>,
    max: usize,
    disabled: bool,
    on_change: Option<Give>,
}
impl PaperTray {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            hint: "Drop files here, or click".into(),
            files: vec![],
            accept: vec![],
            max: 10,
            disabled: false,
            on_change: None,
        }
    }
    pub fn hint(mut self, hint: impl Into<SharedString>) -> Self {
        self.hint = hint.into();
        self
    }
    pub fn files(mut self, files: Vec<TrayFile>) -> Self {
        self.files = files;
        self
    }
    /// The endings that fit, without the dot: `["pdf", "xlsx"]`. All fit when it is not said.
    pub fn accept<S: AsRef<str>>(mut self, endings: impl IntoIterator<Item = S>) -> Self {
        self.accept = endings.into_iter().map(|e| e.as_ref().to_ascii_lowercase()).collect();
        self
    }
    pub fn max(mut self, max: usize) -> Self {
        self.max = max;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_change(mut self, then: impl Fn(&Vec<TrayFile>, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(then));
        self
    }
}
/// Which of the new ones go in: those that fit, as many as there is room for.
fn fitting(paths: &[PathBuf], accept: &[String], room: usize) -> Vec<PathBuf> {
    paths
        .iter()
        .filter(|p| {
            accept.is_empty()
                || p.extension().is_some_and(|e| accept.contains(&e.to_string_lossy().to_ascii_lowercase()))
        })
        .take(room)
        .cloned()
        .collect()
}
/// Every sheet lies a little askew, always the same way for the same file.
fn askew(file: &TrayFile) -> f32 {
    super::show_kit::askew(&file.key(), 3)
}
#[derive(Default)]
struct Tray {
    had: Option<Vec<TrayFile>>,
    /// Taken out and still on their way up.
    lifted: Vec<TrayFile>,
    /// Files are held over it.
    over: bool,
}
impl RenderOnce for PaperTray {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let h = housing(&t);
        let state = window.use_keyed_state((self.id.clone(), "tray"), cx, |_, _| Tray::default());
        let (focus, ringed) = focus_of(&self.id, window, cx);
        let files = self.files;
        let id = self.id.clone();
        let key = move |name: &'static str, f: &TrayFile| ElementId::from((ElementId::from((id.clone(), name)), f.key()));
        // What came since the last drawing starts over the tray, what went flies out.
        let (came, lifted) = state.update(cx, |st, _| {
            let came: Vec<TrayFile> = match &st.had {
                Some(had) => files.iter().filter(|f| !had.contains(f)).cloned().collect(),
                None => vec![],
            };
            if let Some(had) = st.had.take() {
                let gone = had.into_iter().rev().take(5).filter(|f| !files.contains(f));
                st.lifted.extend(gone);
            }
            st.lifted.retain(|f| !files.contains(f));
            st.had = Some(files.clone());
            (came, st.lifted.clone())
        });
        for f in &came {
            hold(key("fall", f), -1., 0., window, cx);
        }
        let over = state.read(cx).over && cx.has_active_drag() && !self.disabled;
        let lean = spring((self.id.clone(), "lean"), if over { 1_f32 } else { 0. }, 420., 0.01, window, cx);
        let shown = files.len().min(5);
        let pile: Vec<(TrayFile, Option<usize>)> = lifted
            .into_iter()
            .map(|f| (f, None))
            .chain(files[files.len() - shown..].iter().cloned().enumerate().map(|(i, f)| (f, Some(i))))
            .collect();
        let sheet_ground = if t.dark { crate::colour::hex(0xd8d2c5) } else { c.card };
        let sheet_ink = if t.dark { crate::colour::hex(0x28241e) } else { c.card_foreground };
        let sheet_line = if t.dark { crate::colour::hex(0xa79f8e) } else { c.border };
        let sheets: Vec<_> = pile
            .into_iter()
            .map(|(f, at)| {
                let out = at.is_none();
                let fall = spring(key("fall", &f), if out { -1_f32 } else { 0. }, 260., 0.01, window, cx);
                let depth = spring(key("pile", &f), at.unwrap_or(shown) as f32, 320., 0.01, window, cx);
                let up = (-fall).max(0.);
                if out && up > 0.98 {
                    let (state, f) = (state.clone(), f.clone());
                    window.defer(cx, move |_, cx| {
                        state.update(cx, |st, cx| {
                            st.lifted.retain(|l| *l != f);
                            cx.notify();
                        })
                    });
                }
                let top = at.is_none_or(|i| i + 1 == shown);
                let x = askew(&f) * 5.;
                div()
                    .absolute()
                    .left(px(16. + x))
                    .right(px(16. - x))
                    // Over the top of the tray it is cut off, as behind the edge of the window.
                    .bottom(px(-22. + up * 120. + depth * 3.))
                    .h(px(104.))
                    .flex()
                    .flex_col()
                    .gap(px(8.))
                    .px(px(14.))
                    .pt(px(12.))
                    .rounded_t(px(3.))
                    .bg(sheet_ground)
                    .text_color(sheet_ink)
                    .opacity(((1. - up) * 3.).clamp(0., 1.))
                    .shadow(vec![crate::colour::shadow(0., 0., 3., 0., gpui::black().opacity(0.28), false)])
                    .when(top, |d| {
                        d.child(
                            div()
                                .flex()
                                .items_center()
                                .gap(px(8.))
                                .child(Icon::FileText.size(px(18.)))
                                .child(div().min_w_0().truncate().text_size(px(13.)).font_weight(FontWeight::BOLD).child(f.name.clone())),
                        )
                        .child(div().h(px(3.)).w_full().rounded_full().bg(sheet_line))
                        .child(div().h(px(3.)).w(gpui::relative(0.8)).rounded_full().bg(sheet_line))
                    })
            })
            .collect();
        let full = files.len() >= self.max;
        let live = !self.disabled && !full;
        let add: Rc<dyn Fn(&[PathBuf], &mut Window, &mut App)> = {
            let (then, accept, now, max) = (self.on_change.clone(), self.accept, files.clone(), self.max);
            Rc::new(move |paths, window, cx| {
                let good = fitting(paths, &accept, max.saturating_sub(now.len()));
                if good.is_empty() {
                    return;
                }
                if let Some(then) = &then {
                    let mut all = now.clone();
                    all.extend(good.iter().map(|p| TrayFile::of(p)));
                    then(&all, window, cx)
                }
            })
        };
        let (dropped, picked) = (add.clone(), add);
        let pick: Rc<dyn Fn(&mut Window, &mut App)> = Rc::new(move |window, cx| {
            let chosen = cx.prompt_for_paths(PathPromptOptions { files: true, directories: false, multiple: true, prompt: None });
            let picked = picked.clone();
            window
                .spawn(cx, async move |cx| {
                    if let Ok(Ok(Some(paths))) = chosen.await {
                        // A window that has closed meanwhile has nothing to be told.
                        cx.update(|window, cx| picked(&paths, window, cx)).ok();
                    }
                })
                .detach();
        });
        let corner = (s.r_control * 1.2).min(px(14.)).max(px(4.));
        let words: SharedString = if files.is_empty() {
            self.hint.clone()
        } else {
            format!("{} of {}, {}", files.len(), self.max, file_size(files.iter().map(|f| f.size).sum())).into()
        };
        let hover = state.clone();
        let done = state.clone();
        let keys = pick.clone();
        let tray = div()
            .id(self.id.clone())
            .role(Role::Button)
            .aria_label(format!("{}. {}", self.label, self.hint))
            .relative()
            .h(px(178.))
            .w_full()
            .map(|d| if live { d.cursor_pointer().track_focus(&focus.tab_stop(true)) } else { d.cursor_not_allowed() })
            // The back of the tray, what lies in it, and the front with the cut-out for a hand.
            .child(div().absolute().left_0().right_0().top(px(34.)).bottom_0().rounded(corner).bg(h.body).border_b_2().border_color(h.body_dim))
            .child(div().absolute().left(px(12.)).right(px(12.)).top(px(46.)).bottom(px(12.)).rounded(px(6.)).bg(h.slot))
            .child(div().absolute().left(px(12.)).right(px(12.)).top_0().bottom(px(42.)).overflow_hidden().children(sheets))
            .child(
                div()
                    .absolute()
                    .left_0()
                    .right_0()
                    .bottom_0()
                    .h(px(74. - lean * 14.))
                    .rounded(corner)
                    .bg(h.body)
                    .border_b_3()
                    .border_color(h.body_dim)
                    .shadow(vec![crate::colour::shadow(0., -2., 4., 0., gpui::black().opacity(0.2), false)])
                    .child(
                        div().absolute().left_0().right_0().top(px(-1.)).flex().justify_center().child(
                            div().h(px(16.)).w(px(96.)).rounded_b(px(14.)).bg(h.slot),
                        ),
                    )
                    .child(
                        div()
                            .absolute()
                            .left_0()
                            .right_0()
                            .bottom_0()
                            .h(px(56. - lean * 10.))
                            .flex()
                            .flex_col()
                            .items_center()
                            .justify_center()
                            .child(div().text_size(px(14.)).font_weight(FontWeight::BOLD).child(self.label.clone()))
                            .child(div().text_size(px(12.)).text_color(c.foreground.opacity(0.75)).child(words)),
                    ),
            )
            .when(ringed, |d| d.child(ring(&t, corner, px(3.))))
            .when(live, |d| {
                d.on_drag_move::<ExternalPaths>(move |e, _, cx| {
                    let inside = e.bounds.contains(&e.event.position);
                    hover.update(cx, |st, cx| {
                        if st.over != inside {
                            st.over = inside;
                            cx.notify();
                        }
                    })
                })
                .on_drop(move |paths: &ExternalPaths, window, cx| {
                    done.update(cx, |st, _| st.over = false);
                    dropped(paths.paths(), window, cx)
                })
                .on_click(move |e, window, cx| {
                    if let gpui::ClickEvent::Mouse(_) = e {
                        pick(window, cx)
                    }
                })
                .on_key_down(move |e, window, cx| {
                    if !e.is_held && matches!(e.keystroke.key.as_str(), "enter" | "space") {
                        cx.stop_propagation();
                        keys(window, cx)
                    }
                })
            });
        let (then, disabled) = (self.on_change, self.disabled);
        let rows: Vec<_> = files
            .iter()
            .enumerate()
            .map(|(i, f)| {
                let (then, all, name) = (then.clone(), files.clone(), f.name.clone());
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .gap(px(8.))
                    .min_h(px(40.))
                    .pl(px(4.))
                    .text_size(px(14.))
                    .child(div().flex_1().min_w_0().truncate().child(name.clone()))
                    .child(div().text_size(px(12.)).text_color(c.muted_foreground).child(file_size(f.size)))
                    .child(
                        IconButton::new(key("out", f), Icon::X, format!("Take out {name}"))
                            .variant(ButtonVariant::Ghost)
                            .disabled(disabled)
                            .on_click(move |_, window, cx| {
                                if let Some(then) = &then {
                                    let mut left = all.clone();
                                    left.remove(i);
                                    then(&left, window, cx)
                                }
                            }),
                    )
            })
            .collect();
        div()
            .w_full()
            .max_w(px(384.))
            .when(self.disabled, |d| d.opacity(0.5))
            .child(tray)
            // Always as high, so the page under it stays where it is.
            .child(
                div()
                    .id((self.id, "list"))
                    .mt(px(12.))
                    .h(px(92.))
                    .flex()
                    .flex_col()
                    .gap(px(4.))
                    .overflow_y_scroll()
                    .when(files.is_empty(), |d| {
                        d.child(div().py(px(10.)).pl(px(4.)).text_size(m.fs_control).text_color(c.muted_foreground).child("Nothing in it yet"))
                    })
                    .children(rows),
            )
    }
}

#[cfg(test)]
mod tests {
    use super::fitting;
    use std::path::PathBuf;
    #[test]
    fn only_what_fits_as_far_as_there_is_room() {
        let all = ["a.PDF", "b.exe", "c.pdf", "d.pdf"].map(PathBuf::from);
        assert_eq!(fitting(&all, &["pdf".into()], 2), ["a.PDF", "c.pdf"].map(PathBuf::from));
        assert_eq!(fitting(&all, &[], 9).len(), 4);
    }
}
