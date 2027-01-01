use super::tooltip::{Side, Tooltip};
use crate::Theme;
use crate::Icon;
use crate::skin::{Skin as _, focus_of};
use gpui::prelude::*;
use gpui::{AnyElement, App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use gpui_base::transition;
use std::rc::Rc;

type Then = Rc<dyn Fn(&mut Window, &mut App)>;

/// A page in the [`Sidebar`].
pub struct SidebarItem {
    id: ElementId,
    label: SharedString,
    icon: Icon,
    active: bool,
    badge: Option<SharedString>,
    then: Option<Then>,
}
impl SidebarItem {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, icon: Icon) -> Self {
        Self { id: id.into(), label: label.into(), icon, active: false, badge: None, then: None }
    }
    /// The page that is shown.
    pub fn active(mut self, active: bool) -> Self {
        self.active = active;
        self
    }
    /// A number or a word at the end.
    pub fn badge(mut self, badge: impl Into<SharedString>) -> Self {
        self.badge = Some(badge.into());
        self
    }
    pub fn on_click(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.then = Some(Rc::new(then));
        self
    }
}
enum Part {
    Label(SharedString),
    Item(SidebarItem),
}
/// The pages of the app, at the left. Folded it shows only the pictures, with the names beside them under the pointer.
#[derive(IntoElement)]
pub struct Sidebar {
    id: ElementId,
    label: SharedString,
    narrow: bool,
    header: Option<AnyElement>,
    parts: Vec<Part>,
    footer: Option<AnyElement>,
    fold: Option<Then>,
}
impl Sidebar {
    /// `label` is read aloud, such as "Pages".
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), narrow: false, header: None, parts: vec![], footer: None, fold: None }
    }
    /// Folded to the pictures. You keep the value, so you can save it.
    pub fn narrow(mut self, narrow: bool) -> Self {
        self.narrow = narrow;
        self
    }
    /// What stands above the pages, such as the name of the app. Draw something small in it while it is folded.
    pub fn header(mut self, one: impl IntoElement) -> Self {
        self.header = Some(one.into_any_element());
        self
    }
    pub fn footer(mut self, one: impl IntoElement) -> Self {
        self.footer = Some(one.into_any_element());
        self
    }
    /// A line at the foot that folds it and opens it again. Turn your value for [`Sidebar::narrow`] round there.
    pub fn on_fold(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.fold = Some(Rc::new(then));
        self
    }
    /// The name of the pages under it.
    pub fn group(mut self, label: impl Into<SharedString>) -> Self {
        self.parts.push(Part::Label(label.into()));
        self
    }
    pub fn item(mut self, item: SidebarItem) -> Self {
        self.parts.push(Part::Item(item));
        self
    }
}
impl RenderOnce for Sidebar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let narrow = self.narrow;
        let to = if narrow { m.h_md + px(24.) } else { px(240.) };
        let width = transition((self.id.clone(), "width"), to, t.glide(), window, cx);
        let parts: Vec<_> = self
            .parts
            .into_iter()
            .enumerate()
            .map(|(i, part)| match part {
                // The names go, the groups stay apart.
                Part::Label(_) if narrow => div().h(px(if i == 0 { 0. } else { 10. })).into_any_element(),
                Part::Label(words) => div()
                    .px(px(10.))
                    .pb(px(4.))
                    .when(i > 0, |d| d.mt(px(12.)))
                    .text_size(m.fs_small)
                    .font_weight(FontWeight::SEMIBOLD)
                    .text_color(c.sidebar_foreground.opacity(0.75))
                    .whitespace_nowrap()
                    .child(words)
                    .into_any_element(),
                Part::Item(item) => draw(item, narrow, &t, window, cx),
            })
            .collect();
        let fold = self.fold.map(|then| {
            let words = if narrow { "Open the menu" } else { "Fold the menu" };
            let one = SidebarItem { then: Some(then), ..SidebarItem::new((self.id.clone(), "fold"), words, Icon::Sidebar) };
            div().flex_none().pt(px(12.)).child(draw(one, narrow, &t, window, cx))
        });
        div()
            .id(self.id)
            .role(Role::Navigation)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .flex_none()
            .gap(px(2.))
            .h_full()
            .w(width)
            .p(px(12.))
            .overflow_hidden()
            .bg(c.sidebar)
            .border_r_1()
            .border_color(c.sidebar_border)
            .text_color(c.sidebar_foreground)
            .text_size(m.fs_control)
            .children(self.header.map(|one| {
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .gap(px(10.))
                    .min_h(m.h_md)
                    .mb(px(8.))
                    .map(|d| if narrow { d.justify_center() } else { d.px(px(6.)) })
                    .child(one)
            }))
            .child(
                div()
                    .id("pages")
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_h_0()
                    .gap(px(2.))
                    .overflow_y_scroll()
                    .children(parts),
            )
            .children(self.footer.map(|one| div().flex_none().pt(px(12.)).child(one)))
            .children(fold)
    }
}
fn draw(item: SidebarItem, narrow: bool, t: &Theme, window: &mut Window, cx: &mut App) -> AnyElement {
    let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
    let (focus, ringed) = focus_of(&item.id, window, cx);
    let (over, over_ink) = (c.sidebar_accent, c.sidebar_accent_foreground);
    let ink = if item.active { c.sidebar_primary_foreground } else { c.sidebar_foreground };
    let corner = s.r_control.min(px(12.));
    let (label, then) = (item.label.clone(), item.then);
    let tip: ElementId = (item.id.clone(), "tip").into();
    let line = gpui_base::Button::new(item.id)
        .track_focus(&focus)
        .accessibility_label(item.label.clone())
        .aria_selected(item.active)
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .gap(px(10.))
        .w_full()
        .h(m.h_item)
        .rounded(corner)
        .text_size(m.fs_control)
        // A button has lines without room, and the words are cut where their line ends.
        .line_height(m.fs_control * 1.4)
        .font_weight(if item.active { FontWeight::BOLD } else { FontWeight::MEDIUM })
        .text_color(ink)
        .whitespace_nowrap()
        .cursor_pointer()
        .map(|d| if narrow { d.justify_center() } else { d.justify_start().px(px(10.)) })
        .map(|d| {
            if item.active { d.bg(c.sidebar_primary) } else { d.hover(move |d| d.bg(over).text_color(over_ink)) }
        })
        .on_click(move |_, window, cx| {
            if let Some(then) = &then {
                then(window, cx)
            }
        })
        // The mark at the side of the dense styles.
        .when(item.active && s.side_mark > px(0.), |d| {
            d.child(
                div()
                    .absolute()
                    .left_0()
                    .top(px(6.))
                    .bottom(px(6.))
                    .w(s.side_mark)
                    .rounded_full()
                    .bg(c.primary),
            )
        })
        .child(item.icon.size(px(20.)))
        .when(!narrow, |d| {
            d.child(div().flex_1().min_w_0().truncate().child(item.label))
                .children(item.badge.map(|badge| div().flex_none().text_size(m.fs_small).child(badge)))
        })
        // It lies inside, or the edge of the sidebar would cut it off.
        .when(ringed, |d| d.child(div().absolute().inset_0().rounded(corner).line(px(2.), c.sidebar_ring)));
    if narrow { Tooltip::new(tip, label, line).side(Side::Right).into_any_element() } else { line.into_any_element() }
}
