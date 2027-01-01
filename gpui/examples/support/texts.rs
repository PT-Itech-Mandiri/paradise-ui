//! The views of filters, code, pictures and messages. The docs show the code between each two marks.
use super::demo::Demo;
use gpui::prelude::*;
use gpui::{AnyElement, Context, Image, ImageFormat, SharedString, Window, div, px};
use paradise_gpui::*;
use std::sync::Arc;

// part: filter-bar
const CHOICES: [(&str, &str); 4] = [("Status", "Open"), ("Status", "Done"), ("Priority", "High"), ("Owner", "Me")];
struct Filters {
    on: Vec<usize>,
}
impl Render for Filters {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut bar = FilterBar::new("filters").on_clear({
            let me = cx.entity();
            move |_, cx| {
                me.update(cx, |this: &mut Filters, cx| {
                    this.on.clear();
                    cx.notify();
                })
            }
        });
        for (i, (name, value)) in CHOICES.into_iter().enumerate() {
            let me = cx.entity();
            let turn = move |cx: &mut gpui::App| {
                me.update(cx, |this: &mut Filters, cx| {
                    match this.on.iter().position(|one| *one == i) {
                        Some(at) => drop(this.on.remove(at)),
                        None => this.on.push(i),
                    }
                    cx.notify();
                })
            };
            bar = if self.on.contains(&i) {
                bar.chip(name, value, move |_, cx| turn(cx))
            } else {
                bar.offer(MenuItem::new(format!("{name}: {value}")).on_click(move |_, cx| turn(cx)))
            };
        }
        div().w(px(480.)).child(bar)
    }
}
// end
// part: code-block
const LOG: &str = "08:00:01 start  worker 1
08:00:02 info   reading the queue, 12 jobs waiting
08:00:04 warn   job 7 took longer than 2 s
08:00:05 error  job 9 failed: the file could not be opened, it will be tried again in a minute
08:00:06 info   11 jobs done";
fn log() -> AnyElement {
    div()
        .w(px(560.))
        .child(CodeBlock::new("log", "worker.log", LOG).max_height(px(288.)).line_tone(|line, _| {
            if line.contains(" error ") {
                Some(LineTone::Error)
            } else if line.contains(" warn ") {
                Some(LineTone::Warning)
            } else {
                None
            }
        }))
        .into_any_element()
}
// end
// part: diff-view
const BEFORE: &str = "export function total(rows) {
  let sum = 0;
  for (const row of rows) {
    sum += row.count;
  }
  return sum;
}

export const name = \"first draft\";";
const AFTER: &str = "export function total(rows) {
  let sum = 0;
  for (const row of rows) {
    sum += row.count ?? 0;
  }
  return sum;
}

export const name = \"second draft\";
export const done = true;";
fn change() -> AnyElement {
    div().w(px(640.)).child(DiffView::new("total", "total.js", BEFORE, AFTER)).into_any_element()
}
// end
// part: image-compare
/// Hills as a drawing, so the view needs no files.
fn hills(sky: &str, hill: &str, light: &str) -> Arc<Image> {
    let drawing = format!(
        r#"<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="{sky}"/><circle cx="470" cy="100" r="46" fill="{light}"/><path d="M0 300 180 150 330 270 460 190 640 310V360H0Z" fill="{hill}"/></svg>"#
    );
    Arc::new(Image::from_bytes(ImageFormat::Svg, drawing.into_bytes()))
}
struct Hills {
    day: Arc<Image>,
    night: Arc<Image>,
}
impl Render for Hills {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().w(px(480.)).child(
            ImageCompare::new("hills", self.day.clone(), self.night.clone()).words("Day", "Night").label("Hills by day and night"),
        )
    }
}
// end
// part: chat-bubble
fn talk() -> AnyElement {
    div()
        .w(px(420.))
        .flex()
        .flex_col()
        .child(ChatBubble::new("Sample User", "09:12").child("Is the truck at the gate?"))
        .child(ChatBubble::new("Sample User", "09:12").follows().child("The crane is free."))
        .child(ChatBubble::new("Me", "09:14").mine().state(Delivery::Read).child("It left a quarter of an hour ago."))
        .child(ChatTyping::new(SharedString::from("Sample User")))
        .into_any_element()
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::new("filter-bar", (536., 110.), |_, _| Filters { on: vec![0, 2] }),
        Demo::still("code-block", (616., 220.), log),
        Demo::still("diff-view", (696., 340.), change),
        Demo::new("image-compare", (536., 326.), |_, _| Hills {
            day: hills("#9ec5e8", "#3f6b4f", "#f2c14e"),
            night: hills("#2f3b63", "#17223b", "#c9d2dc"),
        }),
        Demo::still("chat-bubble", (476., 356.), talk),
    ]
}
