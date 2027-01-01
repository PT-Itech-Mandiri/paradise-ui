//! The keys on the newer parts: one part, what it holds, and what it should hold afterwards. Used by `parts.rs` only.
// `Kept` hands the drawing function what it holds, a Vec included.
#![allow(clippy::ptr_arg)]

use gpui::prelude::*;
use gpui::{AnyElement, Context, SharedString, Window, div, px};
use paradise_gpui::*;

/// A part and the value you would keep for it.
pub struct Kept<T> {
    pub value: T,
    draw: fn(&T, &mut Context<Kept<T>>) -> AnyElement,
}
impl<T: 'static> Kept<T> {
    pub fn new(value: T, draw: fn(&T, &mut Context<Kept<T>>) -> AnyElement) -> Self {
        Self { value, draw }
    }
    fn keep(&mut self, value: T, cx: &mut Context<Self>) {
        self.value = value;
        cx.notify();
    }
}
impl<T: 'static> Render for Kept<T> {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(420.)).child((self.draw)(&self.value, cx))
    }
}

pub fn accordion(open: &Vec<SharedString>, cx: &mut Context<Kept<Vec<SharedString>>>) -> AnyElement {
    Accordion::new("a")
        .open(open.clone())
        .item(AccordionItem::new("when", "When is it due?").child("In two weeks."))
        .item(AccordionItem::new("papers", "Which papers?").child("A packing list."))
        .on_change(cx.listener(|this, open: &Vec<SharedString>, _, cx| this.keep(open.clone(), cx)))
        .into_any_element()
}
pub fn toggle(on: &bool, cx: &mut Context<Kept<bool>>) -> AnyElement {
    Toggle::new("t", "Bold").on(*on).on_change(cx.listener(|this, on: &bool, _, cx| this.keep(*on, cx))).into_any_element()
}
pub fn segments(way: &SharedString, cx: &mut Context<Kept<SharedString>>) -> AnyElement {
    SegmentedControl::new("s", "How it is sent", way.clone())
        .segment(Segment::new("road", "Road"))
        .segment(Segment::new("sea", "Sea"))
        .on_change(cx.listener(|this, way: &SharedString, _, cx| this.keep(way.clone(), cx)))
        .into_any_element()
}
pub fn slider(at: &f32, cx: &mut Context<Kept<f32>>) -> AnyElement {
    Slider::new("v", "Fill")
        .value(*at)
        .step(5.)
        .on_change(cx.listener(|this, at: &Vec<f32>, _, cx| this.keep(at[0], cx)))
        .into_any_element()
}
pub fn reactions(list: &Vec<Reaction>, cx: &mut Context<Kept<Vec<Reaction>>>) -> AnyElement {
    Reactions::new("r", list.clone())
        .on_change(cx.listener(|this, list: &Vec<Reaction>, _, cx| this.keep(list.clone(), cx)))
        .into_any_element()
}
pub fn carousel(at: &usize, cx: &mut Context<Kept<usize>>) -> AnyElement {
    Carousel::new("c", "Drawings")
        .child(div().h(px(80.)).child("One"))
        .child(div().h(px(80.)).child("Two"))
        .start(*at)
        .on_change(cx.listener(|this, at: &usize, _, cx| this.keep(*at, cx)))
        .into_any_element()
}
pub fn plan(tasks: &Vec<Task>, cx: &mut Context<Kept<Vec<Task>>>) -> AnyElement {
    Gantt::new("g", "The job", tasks.clone())
        .today(Date::new(2027, 1, 8))
        .on_change(cx.listener(|this, tasks: &Vec<Task>, _, cx| this.keep(tasks.clone(), cx)))
        .into_any_element()
}
