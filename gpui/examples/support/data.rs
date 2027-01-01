//! The views of the charts and the data table. The docs show the code between each two marks.
use super::demo::Demo;
use gpui::prelude::*;
use gpui::{AnyElement, Context, Window, div, px};
use paradise_gpui::*;
use std::collections::BTreeSet;

// part: chart
fn charts() -> AnyElement {
    let days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    let (came, went) = ([42., 35., 58., 47., 39.], [36., 48., 44., 61., 57.]);
    let half = |chart: gpui::AnyElement| div().w(px(340.)).child(chart);
    div()
        .w(px(704.))
        .flex()
        .flex_wrap()
        .gap(px(24.))
        .child(half(
            Chart::bars("bars", "Tons in and out, as bars")
                .places(days)
                .series(Series::new("In", came))
                .series(Series::new("Out", went))
                .height(px(180.))
                .into_any_element(),
        ))
        .child(half(
            Chart::lines("lines", "Tons in and out, as lines")
                .places(days)
                .series(Series::new("In", came))
                .series(Series::new("Out", went))
                .height(px(180.))
                .into_any_element(),
        ))
        .child(half(
            Chart::areas("areas", "Tons out")
                .places(days)
                .series(Series::new("Out", went))
                .legend(true)
                .height(px(180.))
                .into_any_element(),
        ))
        .child(half(
            DonutChart::new("sold", "What was sold")
                .total_label("tons")
                .part("Pipe", 548.)
                .part("Fittings", 301.)
                .part("Valves", 171.)
                .into_any_element(),
        ))
        .child(
            RankBars::new("customers", "Tons by customer")
                .top(4)
                .item("Refinery", 312.)
                .item("Waterworks", 248.)
                .item("Power station", 190.)
                .item("Chemical plant", 121.)
                .item("Mills", 64.)
                .item("Food works", 41.),
        )
        .child(Sparkline::new("Rising since September", [771., 831., 789., 899., 938., 1084.]))
        .into_any_element()
}
// end
// part: data-table
struct Orders {
    chosen: BTreeSet<usize>,
}
const CUSTOMERS: [&str; 3] = ["Refinery", "Waterworks", "Power station"];
fn tons(row: usize) -> f64 {
    ((row * 37) % 190) as f64 / 10. + 0.4
}
impl Render for Orders {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let number = |row: usize| format!("SO-{}", 1034 - row);
        let me = cx.entity();
        div().w(px(680.)).child(
            Card::new().child(
                DataTable::new("orders", "Orders", 34)
                    .noun("orders")
                    .size(5)
                    .column(
                        DataColumn::new("Order", move |r, _, _| div().font_weight(gpui::FontWeight::BOLD).child(number(r)))
                            .sort(move |r| SortKey::Words(number(r).into())),
                    )
                    .column(
                        DataColumn::new("Customer", |r, _, _| CUSTOMERS[r % 3])
                            .sort(|r| SortKey::Words(CUSTOMERS[r % 3].into()))
                            .share(1.4),
                    )
                    .column(
                        DataColumn::new("Tons", |r, _, _| format!("{:.1}", tons(r)))
                            .sort(|r| SortKey::Number(tons(r)))
                            .end(),
                    )
                    .column(DataColumn::new("State", |r, _, _| {
                        let (words, variant) = if r % 5 == 0 {
                            ("Late", BadgeVariant::Destructive)
                        } else {
                            ("On time", BadgeVariant::Success)
                        };
                        div().flex().child(Badge::new(words).variant(variant))
                    }))
                    .choose(self.chosen.clone(), move |chosen, _, cx| {
                        let chosen = chosen.clone();
                        me.update(cx, |this, cx| {
                            this.chosen = chosen;
                            cx.notify();
                        })
                    })
                    .detail(|r, _, _| {
                        (r % 5 == 0).then(|| "The truck did not leave. Call the driver.".into_any_element())
                    }),
            ),
        )
    }
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::still("chart", (760., 800.), charts),
        Demo::new("data-table", (736., 420.), |_, _| Orders { chosen: BTreeSet::from([1]) }),
    ]
}
