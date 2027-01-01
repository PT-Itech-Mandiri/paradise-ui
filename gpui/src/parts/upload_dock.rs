use super::base::{Give, room};
use crate::{ButtonSize, Icon, IconButton, Progress, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use std::rc::Rc;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum JobStatus {
    Queued,
    Running,
    Done,
    Failed,
}
/// An upload, or another job that runs on by itself.
#[derive(Clone, Debug, PartialEq)]
pub struct Job {
    pub id: SharedString,
    pub name: SharedString,
    pub status: JobStatus,
    /// From 0 to 1. None when nobody knows.
    pub progress: Option<f32>,
    /// A few words under the name, such as the size.
    pub note: Option<SharedString>,
    pub error: Option<SharedString>,
}
impl Job {
    pub fn new(id: impl Into<SharedString>, name: impl Into<SharedString>, status: JobStatus) -> Self {
        Self { id: id.into(), name: name.into(), status, progress: None, note: None, error: None }
    }
    pub fn progress(mut self, progress: f32) -> Self {
        self.progress = Some(progress);
        self
    }
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    pub fn error(mut self, error: impl Into<SharedString>) -> Self {
        self.error = Some(error.into());
        self
    }
}
/// "2 in progress, 1 failed, 3 done".
pub fn summary(jobs: &[Job]) -> String {
    let count = |status| jobs.iter().filter(|j| j.status == status).count();
    let open = count(JobStatus::Running) + count(JobStatus::Queued);
    let parts = [(open, "in progress"), (count(JobStatus::Failed), "failed"), (count(JobStatus::Done), "done")];
    parts.into_iter().filter(|p| p.0 > 0).map(|(n, words)| format!("{n} {words}")).collect::<Vec<_>>().join(", ")
}
type One = Give<SharedString>;
/// Jobs that run on while someone does something else. It folds down to one line.
#[derive(IntoElement)]
pub struct UploadDock {
    id: ElementId,
    title: SharedString,
    jobs: Vec<Job>,
    closed: bool,
    cancel: Option<One>,
    retry: Option<One>,
    remove: Option<One>,
}
impl UploadDock {
    pub fn new(id: impl Into<ElementId>, jobs: impl IntoIterator<Item = Job>) -> Self {
        Self {
            id: id.into(),
            title: "Uploads".into(),
            jobs: jobs.into_iter().collect(),
            closed: false,
            cancel: None,
            retry: None,
            remove: None,
        }
    }
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = title.into();
        self
    }
    /// Folded at the start.
    pub fn closed(mut self) -> Self {
        self.closed = true;
        self
    }
    /// Stops a job that waits or runs. It is given the id of the job.
    pub fn on_cancel(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.cancel = Some(Rc::new(then));
        self
    }
    pub fn on_retry(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.retry = Some(Rc::new(then));
        self
    }
    /// Takes a finished or failed job out of the list.
    pub fn on_remove(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.remove = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for UploadDock {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let first = !self.closed;
        let open = window.use_keyed_state((self.id.clone(), "open"), cx, move |_, _| first);
        let is_open = *open.read(cx);
        let told = summary(&self.jobs);
        let turn = IconButton::new(
            (self.id.clone(), "turn"),
            if is_open { Icon::ChevronUp } else { Icon::ChevronDown },
            format!("Show {}", self.title),
        )
        .size(ButtonSize::Small)
        .on_click(move |_, _, cx| {
            open.update(cx, |o, cx| {
                *o = !*o;
                cx.notify();
            })
        });
        let head = div()
            .flex()
            .items_center()
            .gap(px(8.))
            .py(px(6.))
            .pr(px(6.))
            .pl(px(12.))
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .child(div().truncate().font_weight(FontWeight::SEMIBOLD).child(self.title.clone()))
                    .child(
                        div().truncate().text_size(m.fs_small).text_color(c.muted_foreground).child(if told.is_empty() {
                            "Nothing to do".into()
                        } else {
                            told
                        }),
                    ),
            )
            .child(turn);
        let (id, jobs) = (self.id.clone(), self.jobs);
        let (cancel, retry, remove) = (self.cancel, self.retry, self.remove);
        let look = t.clone();
        let body = room(&(self.id.clone(), "jobs").into(), is_open, &t, window, cx, move |_, _| {
            let t = look;
            let (c, m) = (&t.colours, &t.metrics);
            let lines = jobs.into_iter().map(|job| {
                let key = |what: &'static str| (ElementId::from((id.clone(), what)), job.id.clone());
                let act = |what: &'static str, icon: Icon, words: &str, then: &Option<One>| {
                    then.clone().map(|then| {
                        let id = job.id.clone();
                        IconButton::new(key(what), icon, format!("{words} {}", job.name))
                            .size(ButtonSize::Small)
                            .on_click(move |_, window, cx| then(&id, window, cx))
                    })
                };
                let under: SharedString = match job.status {
                    JobStatus::Failed => job.error.clone().unwrap_or_else(|| "Failed".into()),
                    JobStatus::Done => "Done".into(),
                    JobStatus::Queued => "Waiting".into(),
                    JobStatus::Running => job.note.clone().unwrap_or_default(),
                };
                let name = match job.status {
                    JobStatus::Running => {
                        let mut bar = Progress::new(key("bar"), job.name.clone());
                        if let Some(at) = job.progress {
                            bar = bar.value(at);
                        }
                        bar.into_any_element()
                    }
                    _ => div().text_size(m.fs_small).font_weight(FontWeight::MEDIUM).child(job.name.clone()).into_any_element(),
                };
                let failed = job.status == JobStatus::Failed;
                let done = job.status == JobStatus::Done;
                let open = matches!(job.status, JobStatus::Running | JobStatus::Queued);
                div()
                    .flex()
                    .items_center()
                    .gap(px(8.))
                    .py(px(8.))
                    .pr(px(6.))
                    .pl(px(12.))
                    .border_t_1()
                    .border_color(c.border)
                    .child(
                        div().flex().flex_col().flex_1().min_w_0().child(name).child(
                            div()
                                .flex()
                                .items_center()
                                .gap(px(4.))
                                .text_size(m.fs_small)
                                .text_color(if failed { c.destructive } else { c.muted_foreground })
                                .when(done, |d| d.child(Icon::Check.size(px(16.)).colour(c.success)))
                                .child(under),
                        ),
                    )
                    .children(failed.then(|| act("retry", Icon::Refresh, "Retry", &retry)).flatten())
                    .children(open.then(|| act("cancel", Icon::X, "Cancel", &cancel)).flatten())
                    .children((!open).then(|| act("remove", Icon::X, "Remove", &remove)).flatten())
            });
            div().id((id.clone(), "list")).flex().flex_col().w_full().max_h(px(288.)).overflow_y_scroll().children(lines)
        });
        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.title)
            .w_full()
            .max_w(px(384.))
            .min_w_0()
            .overflow_hidden()
            .rounded(s.r_pop)
            .border(s.bw_pop)
            .border_color(c.edge)
            .bg(c.popover)
            .text_color(c.popover_foreground)
            .text_size(m.fs_control)
            .shadow(s.sh_pop.clone())
            .child(head)
            .children(body)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn the_head_says_how_it_stands() {
        let job = |status| Job::new("a", "a", status);
        let jobs = [job(JobStatus::Running), job(JobStatus::Queued), job(JobStatus::Done)];
        assert_eq!(summary(&jobs), "2 in progress, 1 done");
        assert_eq!(summary(&[]), "");
    }
}
