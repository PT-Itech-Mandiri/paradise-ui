//! The loaders pressed and typed on. Used by `parts.rs` only.
use super::{Maker, is};
use gpui::prelude::*;
use gpui::{Context, Window, div};
use paradise_gpui::CountUp;

struct Count {
    ended: usize,
}
impl Render for Count {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let me = cx.entity();
        div().child(CountUp::new("n", 1250.).on_end(move |_, cx| me.update(cx, |this, _| this.ended += 1)))
    }
}
pub fn shoot(m: &mut Maker) {
    let count = m.part("work-count-up", (200., 100.), |_, cx| cx.new(|_| Count { ended: 0 }), |s| s.settle(60));
    is("a number that has arrived says so once", m.cx.update(|cx| count.read(cx).ended), 1);
}
