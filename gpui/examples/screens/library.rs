//! The pictures, drawings and reports of a workshop. The pictures are drawn here, so nothing is fetched. All of it is
//! invented. Needs `app_shell.rs`.
use super::app_shell::{AppShell, Shell, col, columns, share, shell, table_high};
use gpui::prelude::*;
use gpui::{Context, Entity, Image, ImageFormat, SharedString, Window, div, img, px};
use paradise_gpui::*;
use std::sync::Arc;
use std::time::Duration;

fn svg(ground: &str, body: String) -> Arc<Image> {
    let all = format!(
        r#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"><rect width="800" height="600" fill="{ground}"/>{body}</svg>"#
    );
    Arc::new(Image::from_bytes(ImageFormat::Svg, all.into_bytes()))
}
fn flange(back: &str, steel: &str) -> Arc<Image> {
    let holes: String = (0..8)
        .map(|i| {
            let a = i as f32 / 8. * std::f32::consts::TAU;
            let (x, y) = (400. + a.cos() * 153., 300. + a.sin() * 153.);
            format!(r##"<circle cx="{x:.1}" cy="{y:.1}" r="22" fill="#1f2937"/>"##)
        })
        .collect();
    svg(
        back,
        format!(
            r#"<circle cx="400" cy="300" r="205" fill="{steel}"/><circle cx="400" cy="300" r="100" fill="{back}"/>{holes}"#
        ),
    )
}
fn pipes(back: &str, steel: &str) -> Arc<Image> {
    let mut all = String::new();
    for line in 0..3 {
        for i in 0..4 {
            let (x, y) = (160 + i * 160 + (line % 2) * 40, 180 + line * 140);
            all += &format!(
                r##"<circle cx="{x}" cy="{y}" r="70" fill="{steel}"/><circle cx="{x}" cy="{y}" r="42" fill="#111827"/>"##
            );
        }
    }
    svg(back, all)
}
fn plate(back: &str, steel: &str) -> Arc<Image> {
    svg(
        back,
        format!(
            r##"<path d="M110 150h580v300H110z" fill="{steel}"/><path d="M110 300h580" stroke="#1f2937" stroke-width="6" stroke-dasharray="24 16"/><path d="M400 150v300" stroke="#1f2937" stroke-width="6"/>"##
        ),
    )
}
fn seam(done: bool) -> Arc<Image> {
    let beads: String = (0..if done { 34 } else { 0 })
        .map(|i| {
            format!(
                r##"<ellipse cx="{}" cy="300" rx="22" ry="34" fill="#b45309" stroke="#78350f" stroke-width="4"/>"##,
                18 + i * 23
            )
        })
        .collect();
    svg(
        "#374151",
        format!(
            r##"<rect y="120" width="800" height="360" fill="#9ca3af"/><rect y="285" width="800" height="30" fill="#1f2937"/>{beads}"##
        ),
    )
}
fn pictures() -> Vec<(&'static str, Arc<Image>)> {
    vec![
        ("Blind flange on the bench", flange("#dbeafe", "#64748b")),
        ("Pipe ends in the rack", pipes("#fef3c7", "#78716c")),
        ("Marked plate before the cut", plate("#dcfce7", "#6b7280")),
        ("Finished girth weld", seam(true)),
        ("Slip-on flange, fitted", flange("#fee2e2", "#475569")),
        ("Bundle ready to move", pipes("#e0e7ff", "#94a3b8")),
        ("Base plate layout", plate("#f3e8ff", "#57534e")),
        ("Fit-up before welding", seam(false)),
        ("Orifice flange set", flange("#ccfbf1", "#525252")),
        ("Returned offcuts", pipes("#ffedd5", "#737373")),
    ]
}
const NOTE: &str = "Weld check, joint J-14
Process: root TIG, fill stick
Preheat: 100 degrees C
Visual: passed
Notes: cap is even, no undercut seen.
";
struct Doc {
    name: &'static str,
    kind: &'static str,
    by: &'static str,
    size: u64,
    added: &'static str,
}
macro_rules! doc {
    ($name:literal, $kind:literal, $by:literal, $size:literal, $added:literal) => {
        Doc { name: $name, kind: $kind, by: $by, size: $size, added: $added }
    };
}
const DOCS: [Doc; 5] = [
    doc!("Isometric line 12", "Drawing", "Fitter", 482_000, "12 Jan"),
    doc!("Girth weld J-14", "Photo", "Welder", 2_140_000, "11 Jan"),
    doc!("Pressure test sheet", "Report", "Inspector", 96_000, "9 Jan"),
    doc!("Base plate layout", "Drawing", "Draughter", 310_000, "8 Jan"),
    doc!("Rack after count", "Photo", "Storekeeper", 1_780_000, "6 Jan"),
];
const COLOURS: [(&str, &str); 6] = [
    ("#2563eb", "Blue"),
    ("#dc2626", "Red"),
    ("#ca8a04", "Yellow"),
    ("#16a34a", "Green"),
    ("#7c3aed", "Violet"),
    ("#475569", "Slate"),
];
const FILTERS: [(&str, &str); 6] = [
    ("Kind", "Drawing"),
    ("Kind", "Photo"),
    ("Kind", "Report"),
    ("By", "Welder"),
    ("By", "Fitter"),
    ("By", "Inspector"),
];
const SLIDES: usize = 5;

#[derive(Clone)]
struct Upload {
    id: SharedString,
    name: SharedString,
    status: JobStatus,
    progress: f32,
    note: Option<&'static str>,
    error: Option<&'static str>,
}
fn upload(id: &str, name: &str, status: JobStatus) -> Upload {
    Upload { id: id.to_string().into(), name: name.to_string().into(), status, progress: 0., note: None, error: None }
}

pub struct Library {
    shell: Entity<Shell>,
    pictures: Vec<(&'static str, Arc<Image>)>,
    before_after: (Arc<Image>, Arc<Image>),
    viewer: Entity<LightboxState>,
    slide: usize,
    filters: Vec<(&'static str, &'static str)>,
    columns: Vec<ChooserColumn>,
    colour: SharedString,
    jobs: Vec<Upload>,
    added: usize,
    running: bool,
    files: Entity<ListState>,
    rows: usize,
}
impl Library {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let mut root = upload("a", "weld-root.jpg", JobStatus::Running);
        (root.progress, root.note) = (0.35, Some("2.1 MB"));
        let mut line = upload("b", "line-12.pdf", JobStatus::Queued);
        line.note = Some("480 KB");
        let mut sheet = upload("c", "count-sheet.csv", JobStatus::Failed);
        sheet.error = Some("The connection broke");
        let mut me = Self {
            shell: shell(window, cx),
            pictures: pictures(),
            before_after: (seam(false), seam(true)),
            viewer: cx.new(LightboxState::new),
            slide: 0,
            filters: vec![("Kind", "Photo")],
            columns: vec![
                ChooserColumn::new("name", "Name").locked(),
                ChooserColumn::new("kind", "Kind"),
                ChooserColumn::new("by", "Added by"),
                ChooserColumn::new("size", "Size"),
                ChooserColumn::new("added", "Added"),
            ],
            colour: COLOURS[0].0.into(),
            jobs: vec![root, line, sheet, upload("d", "fit-up.jpg", JobStatus::Done)],
            added: 0,
            running: false,
            files: cx.new(|cx| ListState::new(DOCS.len(), cx)),
            rows: DOCS.len(),
        };
        me.work(cx);
        me
    }
    /// Takes the uploads on a step every 900 ms, as long as one of them waits or runs.
    fn work(&mut self, cx: &mut Context<Self>) {
        if self.running {
            return;
        }
        self.running = true;
        cx.spawn(async move |this, cx| {
            loop {
                cx.background_executor().timer(Duration::from_millis(900)).await;
                let more = this.update(cx, |this, cx| {
                    for job in &mut this.jobs {
                        if job.status == JobStatus::Running {
                            job.progress += 0.05;
                            if job.progress >= 0.999 {
                                (job.status, job.progress) = (JobStatus::Done, 1.);
                            }
                        }
                    }
                    if !this.jobs.iter().any(|j| j.status == JobStatus::Running)
                        && let Some(next) = this.jobs.iter_mut().find(|j| j.status == JobStatus::Queued)
                    {
                        (next.status, next.progress) = (JobStatus::Running, 0.);
                    }
                    this.running = this.jobs.iter().any(|j| matches!(j.status, JobStatus::Running | JobStatus::Queued));
                    cx.notify();
                    this.running
                });
                if !matches!(more, Ok(true)) {
                    break;
                }
            }
        })
        .detach();
    }
    fn dock(&self, cx: &mut Context<Self>) -> UploadDock {
        let jobs = self.jobs.iter().map(|one| {
            let mut job = Job::new(one.id.clone(), one.name.clone(), one.status).progress(one.progress);
            if let Some(note) = one.note {
                job = job.note(note);
            }
            if let Some(error) = one.error {
                job = job.error(error);
            }
            job
        });
        let (cancel, retry, remove) = (cx.entity(), cx.entity(), cx.entity());
        let drop = |me: Entity<Self>| {
            move |id: &SharedString, _: &mut Window, cx: &mut gpui::App| {
                me.update(cx, |this, cx| {
                    this.jobs.retain(|j| &j.id != id);
                    cx.notify();
                })
            }
        };
        UploadDock::new("uploads", jobs).on_cancel(drop(cancel)).on_remove(drop(remove)).on_retry(move |id, _, cx| {
            retry.update(cx, |this, cx| {
                if let Some(job) = this.jobs.iter_mut().find(|j| &j.id == id) {
                    (job.status, job.error) = (JobStatus::Queued, None);
                }
                this.work(cx);
                cx.notify();
            })
        })
    }
    fn files(&mut self, cx: &mut Context<Self>) -> gpui::Div {
        let mut bar = FilterBar::new("filters");
        for (name, value) in FILTERS {
            let me = cx.entity();
            if self.filters.contains(&(name, value)) {
                bar = bar.chip(name, value, move |_, cx| {
                    me.update(cx, |this, cx| {
                        this.filters.retain(|f| f.0 != name);
                        cx.notify();
                    })
                });
            } else {
                bar = bar.offer(MenuItem::new(format!("{name}: {value}")).on_click(move |_, cx| {
                    me.update(cx, |this, cx| {
                        this.filters.retain(|f| f.0 != name);
                        this.filters.push((name, value));
                        cx.notify();
                    })
                }));
            }
        }
        if !self.filters.is_empty() {
            let me = cx.entity();
            bar = bar.on_clear(move |_, cx| {
                me.update(cx, |this, cx| {
                    this.filters.clear();
                    cx.notify();
                })
            });
        }
        let docs: Vec<usize> = (0..DOCS.len())
            .filter(|&i| {
                self.filters.iter().all(
                    |(name, value)| {
                        if *name == "Kind" { DOCS[i].kind == *value } else { DOCS[i].by == *value }
                    },
                )
            })
            .collect();
        let shown: Vec<ChooserColumn> = self.columns.iter().filter(|c| c.locked || !c.hidden).cloned().collect();
        let body = if docs.is_empty() {
            div().child(Empty::new("No file fits").picture(Drawing::new(DrawingName::Joint).height(px(96.))))
        } else {
            let count = docs.len();
            if count != self.rows {
                self.rows = count;
                self.files.update(cx, |list, cx| list.set_count(count, cx));
            }
            let ids: Vec<SharedString> = shown.iter().map(|c| c.id.clone()).collect();
            let mut table = Table::new(&self.files, "Files", move |line, column, _, _| {
                let doc = &DOCS[docs[line]];
                let words: SharedString = match ids[column].as_ref() {
                    "name" => doc.name.into(),
                    "kind" => doc.kind.into(),
                    "by" => doc.by.into(),
                    "size" => file_size(doc.size).into(),
                    _ => doc.added.into(),
                };
                div().w_full().truncate().child(words)
            });
            for column in &shown {
                table =
                    table.column(Column::new(column.label.clone()).share(if column.id == "name" { 1.8 } else { 1. }));
            }
            table_high(table, count, cx)
        };
        col(12.).child(bar).child(body)
    }
}
impl Render for Library {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let t = Theme::of(cx);
        let gap = t.metrics.gap_box;
        let wide = window.viewport_size().width >= px(1200.);

        let add = Button::new("add-files", "Add files").icon(Icon::Upload).on_click(cx.listener(|this, _, _, cx| {
            this.added += 1;
            let n = this.added;
            this.jobs.push(upload(
                &format!("new-{n}"),
                &format!("photo-{}.jpg", this.jobs.len() + 1),
                JobStatus::Queued,
            ));
            this.work(cx);
            cx.notify();
        }));
        let head = PageHeader::new("Library").note("Pictures, drawings and reports of the workshop").child(add);

        let media: Vec<Media> =
            self.pictures.iter().map(|(alt, source)| Media::new(source.clone(), *alt).caption(*alt)).collect();
        let mut slides =
            Carousel::new("week", "This week").start(self.slide).on_change(cx.listener(|this, at: &usize, _, cx| {
                this.slide = *at;
                cx.notify();
            }));
        for (i, (alt, source)) in self.pictures.iter().take(SLIDES).enumerate() {
            let viewer = self.viewer.clone();
            slides = slides.thumbnail(source.clone(), *alt).child(
                div()
                    .id(("slide", i))
                    .w_full()
                    .cursor_pointer()
                    .overflow_hidden()
                    .rounded(t.shape.r_box)
                    .bg(t.colours.muted)
                    .on_click(move |_, window, cx| viewer.update(cx, |v, cx| v.open(i, window, cx)))
                    // Out of the flow, or a picture of another shape would set the height itself.
                    .relative()
                    .h(px(if wide { 360. } else { 280. }))
                    .child(
                        img(source.clone()).absolute().top_0().left_0().size_full().object_fit(gpui::ObjectFit::Cover),
                    ),
            );
        }
        let week = Card::new()
            .title("This week")
            .text("Press a picture to look closer")
            .child(slides)
            .child(Lightbox::new(&self.viewer, media[..SLIDES].to_vec()).label("This week"));
        let all = Card::new()
            .title("All pictures")
            .child(Gallery::new("all", "All pictures", media).size(8).noun("pictures"));

        let chooser = {
            let (me, columns) = (cx.entity(), self.columns.clone());
            Popover::new(
                "columns",
                Button::new("columns-open", "Columns")
                    .variant(ButtonVariant::Outline)
                    .size(ButtonSize::Small)
                    .icon(Icon::Columns),
            )
            .place(Place::BelowEnd)
            .width(px(256.))
            .content(move |_, _, _| {
                ColumnChooser::new("chooser", columns).on_change(move |next, _, cx| {
                    me.update(cx, |this, cx| {
                        this.columns = next.clone();
                        cx.notify();
                    })
                })
            })
        };
        let files = Card::new().title("Files").action(chooser).child(self.files(cx));

        let compare = Card::new().title("Before and after").text("Pull the line across").child(
            div().w_full().child(
                ImageCompare::new("weld", self.before_after.0.clone(), self.before_after.1.clone())
                    .words("Fit-up", "Welded")
                    .label("The joint before and after welding"),
            ),
        );
        let note =
            FilePreview::new("note", "joint-14-check.txt").size(NOTE.len() as u64).text(NOTE).on_download(|_, _| {});
        let mut picker = ColorPicker::new("label-colour", self.colour.clone()).on_change(cx.listener(
            |this, hex: &SharedString, _, cx| {
                this.colour = hex.clone();
                cx.notify();
            },
        ));
        for (hex, name) in COLOURS {
            picker = picker.swatch(hex, name);
        }
        let colour = Card::new()
            .title("Label colour")
            .action(CopyButton::new("copy-colour", self.colour.clone()).label("Copy the colour").small())
            .child(picker);

        let main = col(0.).gap(gap).child(week).child(all).child(files);
        let side = col(0.).gap(gap).child(self.dock(cx)).child(compare).child(note).child(colour);
        AppShell::new(&self.shell, "library").crumb("Home", Some("dashboard")).crumb("Library", None).child(head).child(
            columns(wide, gap)
                .when(wide, |d| d.items_start())
                .child(share(wide, 2.).child(main))
                .child(share(wide, 1.).child(side)),
        )
    }
}
