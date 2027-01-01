//! The frame round the screens of an app: the pages at the side, the bar over the page, the search, the news and the
//! account. A screen hands it its words and parts. Copy this file with the screens that use it.
use gpui::prelude::*;
use gpui::{AnyElement, App, Context, Div, Entity, FontWeight, Global, SharedString, Window, div, px};
use paradise_gpui::*;
use std::rc::Rc;

/// What goes to another page. Your app says it once: `cx.set_global(Navigator(Rc::new(...)))`. Without one the links do
/// nothing.
pub type To = Rc<dyn Fn(&str, &mut Window, &mut App)>;
pub struct Navigator(pub To);
impl Global for Navigator {}

/// Goes to a page by its name, such as `"orders"`.
pub fn go(page: &str, window: &mut Window, cx: &mut App) {
    if let Some(to) = cx.try_global::<Navigator>().map(|one| one.0.clone()) {
        to(page, window, cx)
    }
}

/// The pages of the app: their name in [`go`], their words, their picture and how much waits there.
/// Replace these with yours.
pub(crate) const PAGES: [(&str, &str, Icon, Option<&str>); 8] = [
    ("dashboard", "Home", Icon::Home, None),
    ("orders", "Orders", Icon::Truck, Some("12")),
    ("product", "Products", Icon::Box, None),
    ("quotation", "Quotations", Icon::FileText, None),
    ("inbox", "Inbox", Icon::Message, Some("3")),
    ("library", "Library", Icon::Photo, None),
    ("workspace", "Workspace", Icon::Users, None),
    ("settings", "Settings", Icon::Settings, None),
];
const NEWS: [(&str, &str, TimelineTone); 3] = [
    ("SO-1042 left the warehouse", "8 minutes ago", TimelineTone::Success),
    ("Acme Refinery asked for a new price", "1 hour ago", TimelineTone::Primary),
    ("Gasket 6 inch is below its least stock", "Yesterday, 16:20", TimelineTone::Warning),
];

/// What the frame keeps. One in each screen: `cx.new(|cx| Shell::new(window, cx))`, and let the screen observe it.
pub struct Shell {
    narrow: bool,
    find: Entity<DialogState>,
    query: Entity<InputState>,
}
impl Shell {
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            narrow: false,
            find: cx.new(DialogState::new),
            query: cx.new(|cx| InputState::new(window, cx).placeholder("Search pages and actions")),
        }
    }
}
/// A [`Shell`] whose screen is drawn again when it changes.
pub fn shell<V: 'static>(window: &mut Window, cx: &mut Context<V>) -> Entity<Shell> {
    let one = cx.new(|cx| Shell::new(window, cx));
    cx.observe(&one, |_, _, cx| cx.notify()).detach();
    one
}

/// The frame with one page in it.
#[derive(IntoElement)]
pub struct AppShell {
    shell: Entity<Shell>,
    page: &'static str,
    crumbs: Vec<(SharedString, Option<&'static str>)>,
    fill: bool,
    account: Option<AnyElement>,
    floor: Vec<AnyElement>,
    children: Vec<AnyElement>,
}
impl AppShell {
    pub fn new(shell: &Entity<Shell>, page: &'static str) -> Self {
        Self { shell: shell.clone(), page, crumbs: vec![], fill: false, account: None, floor: vec![], children: vec![] }
    }
    /// One step of the way to this page. With a page to go to it is a link.
    pub fn crumb(mut self, words: impl Into<SharedString>, to: Option<&'static str>) -> Self {
        self.crumbs.push((words.into(), to));
        self
    }
    /// The page is as tall as the window and its parts scroll by themselves.
    pub fn fill(mut self) -> Self {
        self.fill = true;
        self
    }
    /// Your own account button in place of the one here.
    pub fn account(mut self, one: impl IntoElement) -> Self {
        self.account = Some(one.into_any_element());
        self
    }
    /// What stays at the foot of the window while the page scrolls: a save bar or a bar of sections.
    pub fn floor(mut self, one: impl IntoElement) -> Self {
        self.floor.push(one.into_any_element());
        self
    }
}
impl ParentElement for AppShell {
    fn extend(&mut self, more: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(more);
    }
}
impl RenderOnce for AppShell {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m) = (&t.colours, &t.metrics);
        let wide = window.viewport_size().width;
        let (find, query) = {
            let s = self.shell.read(cx);
            (s.find.clone(), s.query.clone())
        };
        let narrow = self.shell.read(cx).narrow || wide < px(900.);

        let mut side = Sidebar::new("app-pages", "Pages").narrow(narrow).header(
            row(10.).child(Glyph::new(glyphs::PIPESTACK).filled(true).size(px(32.))).when(!narrow, |d| {
                d.child(
                    div()
                        .font_family(t.fonts.heading.clone())
                        .font_weight(FontWeight(t.shape.w_title))
                        .line_height(m.fs_control * 1.25)
                        .child("Example Pipe Co."),
                )
            }),
        );
        for (id, words, icon, count) in PAGES {
            let mut item =
                SidebarItem::new(id, words, icon).active(id == self.page).on_click(move |w, cx| go(id, w, cx));
            if let Some(count) = count {
                item = item.badge(count);
            }
            side = side.item(item);
        }

        let mut crumbs = Breadcrumb::new("crumbs");
        for (words, to) in self.crumbs {
            crumbs = match to {
                Some(to) => crumbs.link(words, move |w, cx| go(to, w, cx)),
                None => crumbs.page(words),
            };
        }
        let search = {
            let (find, query) = (find.clone(), query.clone());
            move |_: &gpui::ClickEvent, window: &mut Window, cx: &mut App| Command::open(&find, &query, window, cx)
        };
        let shell = self.shell.clone();
        let bar = TopBar::new()
            .child(IconButton::new("menu", Icon::Sidebar, "Fold the menu").on_click(move |_, _, cx| {
                shell.update(cx, |s, cx| {
                    s.narrow = !s.narrow;
                    cx.notify();
                })
            }))
            .child(crumbs)
            .space()
            .map(|bar| {
                if wide >= px(1100.) {
                    bar.child(
                        row(8.)
                            .child(
                                Button::new("find", "Search")
                                    .variant(ButtonVariant::Outline)
                                    .icon(Icon::Search)
                                    .on_click(search),
                            )
                            .child(Kbd::new("Ctrl K")),
                    )
                } else {
                    bar.child(IconButton::new("find", Icon::Search, "Search").on_click(search))
                }
            })
            .child(
                div()
                    .relative()
                    .child(
                        Popover::new("news", IconButton::new("news-open", Icon::Bell, "News, 3 unread"))
                            .title("News")
                            .place(Place::BelowEnd)
                            .width(px(336.))
                            .content(|_, _, _| {
                                let mut all = Timeline::new();
                                for (title, time, tone) in NEWS {
                                    all = all.item(TimelineItem::new(title).time(time).tone(tone));
                                }
                                div().mt(px(12.)).child(all)
                            }),
                    )
                    .child(div().absolute().top(px(7.)).right(px(8.)).size(px(9.)).rounded_full().bg(c.primary)),
            )
            .child(self.account.unwrap_or_else(|| {
                UserMenu::new("account", "Mira Gasket")
                    .email("mira@example.com")
                    .place(Place::BelowEnd)
                    .item(MenuItem::new("Profile").on_click(|w, cx| go("settings", w, cx)))
                    .item(MenuItem::new("Settings").icon(Icon::Settings).on_click(|w, cx| go("settings", w, cx)))
                    .on_sign_out(|w, cx| go("sign-in", w, cx))
                    .into_any_element()
            }));

        let pages = PAGES.map(|(id, words, icon, _)| CommandLine::new(words, move |w, cx| go(id, w, cx)).icon(icon));
        let actions = [
            CommandLine::new("New quotation", |w, cx| go("quotation", w, cx))
                .icon(Icon::Plus)
                .keys("N")
                .words("offer price"),
            CommandLine::new("Sales of this month", |w, cx| go("dashboard", w, cx))
                .icon(Icon::Columns)
                .words("report chart"),
        ];
        let body = if self.fill {
            div().flex().flex_col().flex_1().min_h_0().min_w_0().children(self.children).into_any_element()
        } else {
            div()
                .id("page")
                .flex_1()
                .min_h_0()
                .overflow_y_scroll()
                .child(
                    col_of(m.gap_box)
                        .w_full()
                        .max_w(px(1280.))
                        .mx_auto()
                        .px(px(24.))
                        .py(px(24.))
                        .children(self.children),
                )
                .into_any_element()
        };
        let keys = (find.clone(), query.clone());
        div()
            .flex()
            .size_full()
            .bg(c.background)
            .text_color(c.foreground)
            // Ctrl K, and Cmd K on a Mac.
            .on_key_down(move |event, window, cx| {
                if event.keystroke.modifiers.secondary(cx) && event.keystroke.key == "k" {
                    Command::open(&keys.0, &keys.1, window, cx)
                }
            })
            .child(side)
            .child(col(0.).flex_1().min_w_0().min_h_0().child(bar).child(body).children(self.floor))
            .child(Command::new(&find, &query).group("Pages", pages).group("Actions", actions))
    }
}

// Small helpers to lay out a screen.

/// Side by side, in the middle of each other.
pub fn row(gap: f32) -> Div {
    div().flex().items_center().gap(px(gap))
}
/// One under the other.
pub fn col(gap: f32) -> Div {
    col_of(px(gap))
}
fn col_of(gap: gpui::Pixels) -> Div {
    div().flex().flex_col().gap(gap).min_w_0()
}
/// Columns of one width each, or one under the other when `wide` is not so.
pub fn columns(wide: bool, gap: gpui::Pixels) -> Div {
    if wide { div().flex().items_stretch().gap(gap).min_w_0() } else { col_of(gap) }
}
/// A column that takes this share of the room, beside the others. In a narrow window it is as high as what it holds.
pub fn share(wide: bool, part: f32) -> Div {
    let mut one = col_of(px(0.));
    if wide {
        one = one.flex_basis(px(0.));
        one.style().flex_grow = Some(part);
        one.style().flex_shrink = Some(1.);
    }
    one
}
/// Quiet words, smaller.
pub fn quiet(words: impl Into<SharedString>, cx: &App) -> Div {
    let t = Theme::of(cx);
    div()
        .text_size(t.metrics.fs_small)
        .line_height(t.metrics.fs_small * 1.5)
        .text_color(t.colours.muted_foreground)
        .child(words.into())
}
/// A title in the letters of the headings.
pub fn title(words: impl Into<SharedString>, size: f32, cx: &App) -> Div {
    let t = Theme::of(cx);
    div()
        .font_family(t.fonts.heading.clone())
        .font_weight(FontWeight(t.shape.w_title))
        .text_size(px(size))
        .line_height(px(size * 1.25))
        .child(words.into())
}
/// A table that is as high as its rows, for one that does not scroll by itself.
pub fn table_high(table: Table, rows: usize, cx: &App) -> Div {
    let line = Theme::of(cx).metrics.h_row;
    div().flex().flex_col().h(line * (rows as f32 + 0.88) + px(1.)).child(table)
}

pub fn state_badge(state: &'static str) -> Badge {
    let variant = match state {
        "Late" => BadgeVariant::Destructive,
        "Packing" => BadgeVariant::Warning,
        "On the road" => BadgeVariant::Info,
        "Delivered" => BadgeVariant::Success,
        _ => BadgeVariant::Neutral,
    };
    Badge::new(state).dot().variant(variant)
}
