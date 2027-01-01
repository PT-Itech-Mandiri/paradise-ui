//! The views of what is put in order and of panels. The docs show the code between each two marks.
use super::demo::Demo;
use gpui::prelude::*;
use gpui::{AnyElement, Context, FontWeight, SharedString, Window, div, px};
use paradise_gpui::*;

// part: sortable-list
struct Steps {
    order: Vec<SharedString>,
}
impl Render for Steps {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut list = SortableList::new("steps", "Steps of the job").on_change(cx.listener(
            |this, order: &Vec<SharedString>, _, cx| {
                this.order = order.clone();
                cx.notify();
            },
        ));
        for id in &self.order {
            let (name, who) = match id.as_ref() {
                "cut" => ("Cut the pipe", "Saw"),
                "bevel" => ("Bevel both ends", "Lathe"),
                "weld" => ("Weld the flanges", "Weld"),
                _ => ("Pressure test", "Test"),
            };
            list = list.item(SortItem::new(id.clone(), name).child(
                div().flex().items_center().justify_between().gap(px(8.)).child(name).child(Badge::new(who)),
            ));
        }
        div().w(px(360.)).child(list)
    }
}
// end
// part: column-chooser
struct Chooser {
    columns: Vec<ChooserColumn>,
}
impl Render for Chooser {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(280.)).child(ColumnChooser::new("columns", self.columns.clone()).on_change(cx.listener(
            |this, columns: &Vec<ChooserColumn>, _, cx| {
                this.columns = columns.clone();
                cx.notify();
            },
        )))
    }
}
// end
// part: kanban
struct Orders {
    columns: Vec<Vec<SharedString>>,
}
fn job(id: &SharedString) -> KanbanCard {
    let (title, customer) = match id.as_ref() {
        "SO-1051" => ("Seamless pipe 6 in", "Refinery"),
        "SO-1052" => ("Weld neck flanges 4 in", "Waterworks"),
        "SO-1053" => ("Spiral gaskets 6 in", "Power station"),
        _ => ("Butterfly valves 8 in", "Chemical plant"),
    };
    KanbanCard::new(id.clone(), id.clone())
        .child(div().font_weight(FontWeight::SEMIBOLD).child(title))
        .child(div().opacity(0.7).child(customer))
        .child(div().flex().mt(px(6.)).child(Badge::new(id.clone())))
}
impl Render for Orders {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut board = Kanban::new("orders", "Orders of this week").on_change(cx.listener(
            |this, columns: &Vec<Vec<SharedString>>, _, cx| {
                this.columns = columns.clone();
                cx.notify();
            },
        ));
        for (i, (id, title)) in [("new", "To pick"), ("doing", "Packing"), ("done", "On the road")].into_iter().enumerate() {
            let mut column = KanbanColumn::new(id, title);
            if id == "doing" {
                column = column.limit(2);
            }
            for card in &self.columns[i] {
                column = column.card(job(card));
            }
            board = board.column(column);
        }
        div().w(px(660.)).child(board)
    }
}
// end
// part: bento
struct Tiles {
    order: Vec<SharedString>,
}
fn figure(name: &'static str, value: &'static str) -> AnyElement {
    div()
        .child(div().opacity(0.7).child(name))
        .child(div().text_size(px(30.)).font_weight(FontWeight::BOLD).child(value))
        .into_any_element()
}
impl Render for Tiles {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut grid = Bento::new("day", "The day at a glance").on_change(cx.listener(
            |this, order: &Vec<SharedString>, _, cx| {
                this.order = order.clone();
                cx.notify();
            },
        ));
        for id in &self.order {
            grid = grid.item(match id.as_ref() {
                "tons" => BentoItem::new("tons", "Tons sold").cols(2).child(figure("Tons sold", "1,084")),
                "open" => BentoItem::new("open", "Open orders").child(figure("Open orders", "49")),
                "rack" => BentoItem::new("rack", "Rack B").child(Meter::new("rack", "Rack B", 86.).tone(MeterTone::Warning)),
                "late" => BentoItem::new("late", "Late trucks").child(figure("Late trucks", "2")),
                _ => BentoItem::new("week", "This week").cols(2).child(figure("This week", "18")),
            });
        }
        div().w(px(800.)).child(grid)
    }
}
// end
// part: resizable
fn panels() -> AnyElement {
    div()
        .w(px(480.))
        .h(px(200.))
        .border_1()
        .border_color(gpui::rgb(0x9a948a))
        .rounded(px(8.))
        .child(
            Resizable::new("split")
                .panel(ResizablePanel::new().size(35.).min(20.).child(div().p(px(16.)).child("Orders")))
                .panel(ResizablePanel::new().min(30.).child(div().p(px(16.)).child("The order that is open"))),
        )
        .into_any_element()
}
// end

pub fn demos() -> Vec<Demo> {
    vec![
        Demo::new("sortable-list", (416., 270.), |_, _| Steps {
            order: ["cut", "bevel", "weld", "test"].map(Into::into).into(),
        }),
        Demo::new("column-chooser", (336., 300.), |_, _| Chooser {
            columns: vec![
                ChooserColumn::new("task", "Task").locked(),
                ChooserColumn::new("owner", "Owner"),
                ChooserColumn::new("due", "Due date"),
                ChooserColumn::new("status", "Status"),
                ChooserColumn::new("notes", "Notes").hidden(),
            ],
        }),
        Demo::new("kanban", (716., 420.), |_, _| Orders {
            columns: vec![
                vec!["SO-1051".into(), "SO-1052".into(), "SO-1053".into()],
                vec!["SO-1048".into()],
                vec![],
            ],
        }),
        Demo::new("bento", (856., 420.), |_, _| Tiles {
            order: ["tons", "open", "rack", "late", "week"].map(Into::into).into(),
        }),
        Demo::still("resizable", (536., 256.), panels),
    ]
}
