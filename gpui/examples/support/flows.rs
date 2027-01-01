//! The views of messages, plans and media. The docs show the code between each two marks.
use super::demo::Demo;
use gpui::prelude::*;
use gpui::{AnyElement, Context, Entity, Image, ImageFormat, SharedString, Window, div, px};
use paradise_gpui::*;
use std::sync::Arc;

// part: chat-composer
struct Writing {
    note: Entity<TextareaState>,
}
impl Writing {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let note = cx.new(|cx| TextareaState::new(window, cx).auto_grow(1, 8).placeholder("Write a message"));
        Self { note }
    }
}
impl Render for Writing {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().w(px(420.)).child(ChatComposer::new("composer", &self.note).on_send(|message, _, _| {
            println!("{}", message.text);
            true
        }))
    }
}
// end
// part: comment
fn remarks() -> AnyElement {
    div()
        .w(px(460.))
        .child(
            Comment::new("Sample User", "Today, 09:12")
                .role("Warehouse")
                .child("Two of the flanges have a scratch on the face. I have put them aside.")
                .action(Button::new("reply", "Reply").variant(ButtonVariant::Ghost).size(ButtonSize::Small))
                .reply(Comment::new("Another User", "Today, 09:30").child("Send them back with the next truck.")),
        )
        .into_any_element()
}
// end
// part: reactions
struct Liked {
    list: Vec<Reaction>,
}
impl Render for Liked {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().child(Reactions::new("reactions", self.list.clone()).on_change(cx.listener(
            |this, list: &Vec<Reaction>, _, cx| {
                this.list = list.clone();
                cx.notify();
            },
        )))
    }
}
// end
// part: notification-list
struct Notices {
    items: Vec<Notice>,
}
fn notices() -> Vec<Notice> {
    let today = Date::new(2027, 1, 20);
    vec![
        Notice::new("late", "Truck 7 is late", today, (9, 40)).text("It left an hour after its time.").icon(Icon::Truck),
        Notice::new("order", "Order SO-1042 is packed", today, (8, 15)).icon(Icon::Folder),
        Notice::new("stock", "Rack B is nearly full", today.add_days(-1), (16, 2)).read(),
    ]
}
impl Render for Notices {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(440.)).child(
            NotificationList::new("notices", self.items.clone()).now(Date::new(2027, 1, 20)).on_change(cx.listener(
                |this, items: &Vec<Notice>, _, cx| {
                    this.items = items.clone();
                    cx.notify();
                },
            )),
        )
    }
}
// end
// part: upload-dock
fn uploads() -> AnyElement {
    div()
        .w(px(384.))
        .child(
            UploadDock::new(
                "dock",
                [
                    Job::new("a", "stock.xlsx", JobStatus::Running).progress(0.62).note("96 KB"),
                    Job::new("b", "mill-certificate.pdf", JobStatus::Done),
                    Job::new("c", "yard-from-above.jpg", JobStatus::Failed).error("Larger than 20 MB"),
                ],
            )
            .on_cancel(|id, _, _| println!("cancel {id}"))
            .on_retry(|id, _, _| println!("retry {id}"))
            .on_remove(|id, _, _| println!("remove {id}")),
        )
        .into_any_element()
}
// end
// part: month-calendar
fn month() -> AnyElement {
    let day = |d| Date::new(2027, 1, d);
    div()
        .w(px(700.))
        .child(
            MonthCalendar::new(
                "month",
                [
                    CalendarEvent::new("count", "Stock count", day(4)).until(day(6)).tone(EventTone::Info),
                    CalendarEvent::new("ship", "Ship to refinery", day(12)),
                    CalendarEvent::new("audit", "Audit", day(20)).tone(EventTone::Warning),
                    CalendarEvent::new("train", "Crane training", day(20)).tone(EventTone::Success),
                    CalendarEvent::new("visit", "Visit", day(20)),
                    CalendarEvent::new("pay", "Accounts close", day(20)).tone(EventTone::Destructive),
                ],
            )
            .month(day(1))
            .today(day(20)),
        )
        .into_any_element()
}
// end
// part: gantt
struct Plan {
    tasks: Vec<Task>,
}
impl Render for Plan {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(720.)).child(
            Gantt::new("plan", "The job", self.tasks.clone()).day_width(px(20.)).today(Date::new(2027, 1, 8)).on_change(cx.listener(
                |this, tasks: &Vec<Task>, _, cx| {
                    this.tasks = tasks.clone();
                    cx.notify();
                },
            )),
        )
    }
}
// end
// part: editable-table
struct Stock {
    rows: Vec<EditRow>,
}
impl Render for Stock {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(560.)).child(
            Card::new().flush().child(
                EditableTable::new("stock", "Stock", self.rows.clone())
                    .column(EditColumn::new("Goods").editable().share(2.))
                    .column(EditColumn::new("Rack").editable())
                    .column(EditColumn::new("Pieces").editable().number().end())
                    .group("pipe", "Pipe")
                    .group("fittings", "Fittings")
                    .on_change(cx.listener(|this, rows: &Vec<EditRow>, _, cx| {
                        this.rows = rows.clone();
                        cx.notify();
                    })),
            ),
        )
    }
}
// end
/// A drawing with a number on it in dots, so the views need no files.
fn drawing(n: usize) -> Arc<Image> {
    let colour = ["#3f6b4f", "#6b4a6e", "#b4552f", "#2f5d8a", "#8a7a2f", "#455a64"][n % 6];
    let sun = 110 + (n % 3) * 90;
    let svg = format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="{colour}"/><circle cx="{sun}" cy="150" r="70" fill="#f2c14e"/><path d="M0 340 120 230 220 320 300 250 400 330V400H0Z" fill="#f4efe6"/></svg>"##
    );
    Arc::new(Image::from_bytes(ImageFormat::Svg, svg.into_bytes()))
}
// part: carousel
struct Slides {
    pictures: Vec<Arc<Image>>,
}
impl Render for Slides {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let mut slides = Carousel::new("slides", "Drawings").show(3);
        for picture in &self.pictures {
            slides = slides.child(gpui::img(picture.clone()).w_full().h(px(150.)).rounded(px(8.)));
        }
        div().w(px(520.)).child(slides)
    }
}
// end
// part: gallery
struct Drawings {
    items: Vec<Media>,
}
impl Render for Drawings {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().w(px(600.)).child(Gallery::new("drawings", "Drawings", self.items.clone()).size(8).noun("drawings"))
    }
}
// end
fn media() -> Vec<Media> {
    (0..14)
        .map(|i| {
            Media::new(drawing(i), format!("drawing {}", i + 1))
                .caption(format!("Drawing {}: a sun over a plain ground.", i + 1))
        })
        .collect()
}
// part: lightbox
struct Viewer {
    open: Entity<LightboxState>,
    items: Vec<Media>,
}
impl Render for Viewer {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .child(
                Button::new("look", "Look at the drawings")
                    .variant(ButtonVariant::Outline)
                    .on_click(cx.listener(|this, _, window, cx| this.open.update(cx, |o, cx| o.open(0, window, cx)))),
            )
            .child(Lightbox::new(&self.open, self.items.clone()))
    }
}
// end
// part: file-preview
const NOTES: &str = "Gate 2 opens at seven.\nThe crane is free after ten.\nCall before you come.";
fn preview() -> AnyElement {
    div()
        .w(px(440.))
        .flex()
        .flex_col()
        .gap(px(12.))
        .child(FilePreview::new("notes", "gate-notes.txt").size(86).text(SharedString::from(NOTES)).on_download(|_, _| {}))
        .child(FilePreview::new("film", "loading.mp4").size(8_400_000).on_download(|_, _| {}))
        .into_any_element()
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::new("chat-composer", (476., 170.), Writing::new),
        Demo::still("comment", (516., 230.), remarks),
        Demo::new("reactions", (360., 250.), |_, _| Liked {
            list: vec![
                Reaction { emoji: "👍".into(), count: 3, mine: true },
                Reaction { emoji: "🔥".into(), count: 1, mine: false },
            ],
        }),
        Demo::new("notification-list", (496., 400.), |_, _| Notices { items: notices() }),
        Demo::still("upload-dock", (440., 300.), uploads),
        Demo::still("month-calendar", (756., 640.), month),
        Demo::new("gantt", (776., 250.), |_, _| {
            let day = |d| Date::new(2027, 1, d);
            Plan {
                tasks: vec![
                    Task::new("draw", "Drawings", day(4), day(8)),
                    Task::new("buy", "Buy the pipe", day(7), day(13)).tone(EventTone::Info),
                    Task::new("weld", "Weld", day(14), day(20)).tone(EventTone::Warning),
                    Task::new("test", "Pressure test", day(21), day(22)).tone(EventTone::Success),
                ],
            }
        }),
        Demo::new("editable-table", (616., 380.), |_, _| Stock {
            rows: vec![
                EditRow::new("1", ["Seamless pipe 6 in", "A-04", "120"]).group("pipe"),
                EditRow::new("2", ["Welded pipe 8 in", "A-07", "64"]).group("pipe"),
                EditRow::new("3", ["Elbow 90, 4 in", "B-02", "310"]).group("fittings"),
                EditRow::new("4", ["Tee 6 in", "B-05", "85"]).group("fittings"),
            ],
        }),
        Demo::new("carousel", (576., 270.), |_, _| Slides { pictures: (0..6).map(drawing).collect() }),
        Demo::new("gallery", (656., 420.), |_, _| Drawings { items: media() }),
        Demo::new("lightbox", (760., 520.), |_, cx| Viewer { open: cx.new(LightboxState::new), items: media() }),
        Demo::still("file-preview", (496., 356.), preview),
    ]
}
